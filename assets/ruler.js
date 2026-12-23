/* เกมไม้บรรทัด (ป.2): วัดความยาว (ซม. มม.) และวัดส่วนสูง (ซม. เมตร) ใช้เครื่องเล่นใน stepgame.js
   ไม้บรรทัดในจอย่อขยายตามขนาดจอ จึงไม่เท่าของจริง (บอกเด็กไว้ในเมนู) */
(function () {
  'use strict';
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function one(l) { return l[rnd(0, l.length - 1)]; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // ลากในภาพ svg: move(ระยะที่ลากไปแล้วในหน่วยของ viewBox)
  function drag(svg, el, start, move, end) {
    el.onpointerdown = function (e) {
      if (e.button) return;
      e.preventDefault();
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, k = Math.min(r.width / vb.width, r.height / vb.height) || 1, x = e.clientX, y = e.clientY, from = start();
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ลากต่อได้ตราบที่นิ้วอยู่บนไม้บรรทัด */ }
      el.onpointermove = function (m) { move(from, (m.clientX - x) / k, (m.clientY - y) / k); };
      el.onpointerup = el.onpointercancel = function () { el.onpointermove = el.onpointerup = el.onpointercancel = null; end(); };
    };
  }
  /* แว่นขยายที่ลากได้: กรอบสีฟ้าบนภาพใหญ่ บอกว่าแว่นอยู่ตรงไหน ลากกรอบ ลากในแว่น หรือแตะที่ภาพใหญ่ก็ได้
     ax = 'x' เลื่อนซ้ายขวา 'y' เลื่อนขึ้นลง · w h ขนาดที่เห็นในแว่น · fix ตำแหน่งของอีกแกน
     เริ่มที่จุดที่ต้องอ่าน และกลับมาจุดนั้นเมื่อตอบผิด จะได้เห็นเลขนับช่อง */
  function Lens(ax, w, h, fix) {
    var hz = ax === 'x', me = { p: 0 }, step, wrong, lo, hi;
    function box() { return (hz ? me.p + ' ' + fix : fix + ' ' + me.p) + ' ' + w + ' ' + h; }
    me.at = function (s, st, p, a, b) { lo = a; hi = b; if (step !== s || wrong !== st.wrong) { step = s; wrong = st.wrong; me.p = clamp(p, lo, hi); } };
    me.frame = function () { return '<rect data-lens class="rl-lens" x="' + (hz ? me.p : fix) + '" y="' + (hz ? fix : me.p) + '" width="' + w + '" height="' + h + '" rx="8"/>'; };
    me.zoom = function (inner, cls, label) { return '<div class="rl-zoom' + (cls || '') + '"><span>🔍 แว่นขยาย <small>ลากดูได้</small></span><svg class="' + (hz ? 'rl-x' : 'rl-y') + '" data-zoom viewBox="' + box() + '" role="img" aria-label="' + label + '">' + inner + '</svg></div>'; };
    me.bind = function (app) {
      var big = app.querySelector('.sg-svg'), f = app.querySelector('[data-lens]'), z = app.querySelector('[data-zoom]');
      function put(v) { me.p = clamp(v, lo, hi); f.setAttribute(ax, me.p); z.setAttribute('viewBox', box()); }
      function from() { return me.p; }
      function none() { /* วางตรงไหนก็อยู่ตรงนั้น */ }
      drag(big, f, from, function (o, dx, dy) { put(o + (hz ? dx : dy)); }, none);
      drag(z, z, from, function (o, dx, dy) { put(o - (hz ? dx : dy)); }, none);
      f.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false }); // ลากกรอบแล้วหน้าเว็บไม่เลื่อนตาม
      big.onclick = function (e) {
        if (e.target === f) return;
        var r = big.getBoundingClientRect(), vb = big.viewBox.baseVal, k = Math.min(r.width / vb.width, r.height / vb.height) || 1;
        put(hz ? (e.clientX - r.left - (r.width - vb.width * k) / 2) / k - w / 2 : (e.clientY - r.top - (r.height - vb.height * k) / 2) / k - h / 2);
      };
    };
    return me;
  }
  function cmm(mm) { return [mm >= 10 ? Math.floor(mm / 10) + ' ซม.' : '', mm % 10 ? mm % 10 + ' มม.' : ''].filter(Boolean).join(' '); }

  /* ==================== วัดความยาว ==================== */
  var K = 5, W = 156, X0 = 14, Y = 96, RL = 120, PAD = 6; // 1 มม. = 5 หน่วย, ของวางเริ่มที่ 14 มม., ไม้บรรทัดยาว 12 ซม. ขอบซ้ายก่อนเลข 0 กว้าง 6 มม.
  // วาดของยาว L หน่วยพอดี ปลายซ้ายที่ x = 0 ปลายขวาที่ x = L · b = เลื่อนลงให้ชิดไม้บรรทัด · ปลายทั้งสองข้างต้องสูงไม่เกิน 40 เหนือไม้บรรทัด แว่นขยายจึงเห็น
  var THINGS = [
    { n: 'ดินสอ', b: 8, min: 40, max: 100, d: function (L) { return '<rect x="0" y="-34" width="22" height="26" rx="5" fill="#F28B9B"/><rect x="18" y="-34" width="14" height="26" fill="#B8C0CC"/><rect x="32" y="-34" width="' + (L - 80) + '" height="26" fill="#F4B400"/><rect x="32" y="-25" width="' + (L - 80) + '" height="8" fill="#FFD34E"/><path d="M' + (L - 48) + ' -34L' + L + ' -21L' + (L - 48) + ' -8z" fill="#F3D3A6"/><path d="M' + (L - 18) + ' -25.900L' + L + ' -21L' + (L - 18) + ' -16.100z" fill="#333"/>'; } },
    { n: 'สีเทียน', b: 6, min: 30, max: 80, d: function (L) { return '<rect x="0" y="-42" width="' + (L - 40) + '" height="36" rx="5" fill="#E5484D"/><path d="M' + (L - 40) + ' -37L' + (L - 6) + ' -30Q' + (L + 6) + ' -24 ' + (L - 6) + ' -18L' + (L - 40) + ' -11z" fill="#C8323A"/><rect x="' + L * .16 + '" y="-42" width="' + L * .42 + '" height="36" fill="#FFE3E3"/>'; } },
    { n: 'หนอนน้อย', min: 40, max: 90, d: function (L) { var n = Math.max(4, Math.round(L / 46)), r = 19, s = '', i, x; for (i = 0; i < n; i++) { x = r + (L - 2 * r) * i / (n - 1); s += '<circle cx="' + x + '" cy="' + (-r - (i % 2 ? 7 : 0)) + '" r="' + r + '" fill="' + (i === n - 1 ? '#5BB450' : i % 2 ? '#A6D96A' : '#7CC464') + '"/>'; } x = L - r; var y = -r - ((n - 1) % 2 ? 7 : 0); return s + '<circle cx="' + (x + 4) + '" cy="' + (y - 5) + '" r="3.500" fill="#222"/><path d="M' + (x - 2) + ' ' + (y + 6) + 'q6 5 11 -1" stroke="#222" stroke-width="2.500" fill="none"/><path d="M' + (x - 4) + ' ' + (y - 17) + 'l-4 -12M' + (x + 4) + ' ' + (y - 18) + 'l3 -12" stroke="#5BB450" stroke-width="3" stroke-linecap="round"/>'; } },
    { n: 'แปรงสีฟัน', b: 8, min: 60, max: 100, d: function (L) { return '<rect x="0" y="-22" width="' + L + '" height="14" rx="7" fill="#3BA7C9"/><rect x="' + (L - 74) + '" y="-46" width="62" height="25" rx="3" fill="#E8F6FB"/><path d="M' + (L - 60) + ' -46v24M' + (L - 46) + ' -46v24M' + (L - 32) + ' -46v24" stroke="#9CD3E6" stroke-width="3"/>'; } },
    { n: 'แครอท', b: 5, min: 50, max: 100, d: function (L) { return '<path d="M36 -40Q22 -48 7 -44Q14 -33 24 -31Q10 -32 0 -26Q10 -20 24 -21Q14 -19 8 -9Q24 -6 37 -14z" fill="#4CA64C"/><path d="M30 -46Q44 -50 60 -46L' + L + ' -24L60 -6Q44 -4 32 -10Q20 -28 30 -46z" fill="#F2811D"/><path d="M62 -40l-6 12M' + L * .45 + ' -34l-5 10" stroke="#D96A0B" stroke-width="3"/>'; } },
    { n: 'ริบบิ้น', b: 8, min: 30, max: 100, d: function (L) { return '<path d="M0 -36H' + L + 'l-14 14l14 14H0l14 -14z" fill="#C77DDB"/><path d="M12 -22H' + (L - 14) + '" stroke="#F0D3F7" stroke-width="5" stroke-dasharray="12 9"/>'; } }
  ];
  function ruler() {
    var s = '<rect x="' + -PAD * K + '" y="0" width="' + (RL + 2 * PAD) * K + '" height="96" rx="8" fill="#FFE08A" stroke="#D9A514" stroke-width="2"/>';
    for (var m = 0; m <= RL; m++) s += '<path d="M' + m * K + ' 0v' + (m % 10 === 0 ? 32 : m % 5 === 0 ? 24 : 15) + '" stroke="#3A2E05" stroke-width="' + (m % 10 === 0 ? 2.4 : 1.2) + '"/>';
    for (m = 0; m <= RL; m += 10) s += '<text x="' + m * K + '" y="57" font-size="27" font-weight="700" fill="#3A2E05" text-anchor="middle">' + m / 10 + '</text>';
    return s + '<text x="' + (RL * K - 6) + '" y="84" font-size="19" fill="#6B5300" text-anchor="end">เซนติเมตร (ซม.) ช่องเล็ก = 1 มม.</text>';
  }

  function length(level) {
    return function (i) {
      var t = one(THINGS), hard = level === 'hard', mm, a = 0;
      mm = level === 'easy' ? rnd(t.min / 10, t.max / 10) * 10 : (function () { var v; do { v = rnd(t.min, t.max); } while (v % 10 === 0); return v; })();
      if (hard) a = rnd(1, Math.min(4, Math.floor((115 - mm) / 10))) * 10;
      if (hard && i >= 3) { var ra = rnd(1, 8); a += ra; mm = Math.floor(mm / 10) * 10 + rnd(1, 9 - ra); } // เริ่มที่มิลลิเมตรด้วย แต่ยังไม่ต้องยืม
      var b = a + mm, off = hard ? -a : rnd(9, 24), cm = Math.floor(mm / 10), r = mm % 10, bcm = Math.floor(b / 10), br = b % 10, conv = !hard && level === 'mid' && i % 2 === 1;
      if (!hard && i === 1) off = PAD; // ข้อล่อ: วางขอบไม้บรรทัดชนปลายไว้ก่อน เลข 0 ยังไม่ตรง
      function f(v) { return level === 'easy' ? [{ u: 'ซม.', ans: v / 10 }] : [{ u: 'ซม.', ans: Math.floor(v / 10) }, { u: 'มม.', ans: v % 10 }]; }
      var steps = [];
      function readHint(v, at) {
        var c = Math.floor(at / 10), e = at % 10;
        if (level === 'easy') return v[0] === c + 1 ? 'เริ่มนับจาก 0 นะ ไม่ใช่ 1 อ่านเลขที่ตรงกับปลายเลย' : 'ดูเส้นประที่ปลายขวา ว่าลงมาตรงกับเลขไหน';
        return v[0] !== c ? 'ปลายเลยเลข ' + c + ' มาแล้ว แต่ยังไม่ถึงเลข ' + (c + 1) + ' แปลว่า ' + c + ' ซม. กว่าๆ' : 'นับช่องเล็กต่อจากเลข ' + c + ' ตามเลขสีส้มในแว่นขยาย ช่องละ 1 มม.' + (e > 5 ? ' ขีดยาวปานกลางคือ 5 มม.' : '');
      }
      if (!hard) {
        steps.push({ t: 'align', text: 'ลากไม้บรรทัดให้<b>เลข 0</b> ตรงกับปลายซ้ายของ' + t.n, btn: '✔ ตรงแล้ว', ok: 'เลข 0 ตรงกับปลายพอดี',
          check: function () { return off === 0 || (off === PAD ? 'นั่นคือ<b>ขอบไม้บรรทัด</b> ไม่ใช่เลข 0 เลื่อนให้ขีดที่มีเลข 0 ตรงกับปลาย' : off === -10 ? 'ตอนนี้เลข 1 ตรงกับปลาย ต้องเริ่มที่<b>เลข 0</b> นะ' : 'เลข 0 ยังอยู่ทาง' + (off > 0 ? 'ขวา เลื่อนไปทางซ้าย' : 'ซ้าย เลื่อนไปทางขวา') + 'อีกนิด'); },
          solve: function () { off = 0; }, why: 'วางเลข 0 ให้ตรงกับปลายซ้ายแบบนี้',
          bind: function (app, api) {
            var svg = app.querySelector('.rl-svg'), g = app.querySelector('[data-ruler]');
            function put(v) { off = clamp(v, -20, 26); g.setAttribute('transform', 'translate(' + (X0 + off) * K + ' ' + Y + ')'); }
            drag(svg, g, function () { return off; }, function (from, dx) { put(from + dx / K); }, function () { put(Math.abs(off) < 1.6 ? 0 : Math.round(off)); });
            app.querySelectorAll('[data-nudge]').forEach(function (n) { n.onclick = function () { put(Math.round(off) + +n.getAttribute('data-nudge')); }; });
          } });
        steps.push({ t: 'end', at: mm, text: 'ปลายขวาตรงกับเลขไหน ' + t.n + 'ยาวเท่าไร', fields: f(mm), ok: t.n + 'ยาว ' + cmm(mm), hint: function (v) { return readHint(v, mm); }, why: r ? 'ปลายเลยเลข ' + cm + ' มา ' + r + ' ช่องเล็ก' : 'เพราะปลายตรงกับเลข ' + cm });
        if (conv) steps.push({ t: 'conv', text: cmm(mm) + ' เท่ากับกี่มิลลิเมตร (1 ซม. = 10 มม.)', fields: [{ u: 'มม.', ans: mm }], hint: cm + ' ซม. เท่ากับ ' + cm * 10 + ' มม. แล้วบวกอีก ' + r + ' มม.', why: 'เพราะ ' + cm * 10 + ' + ' + r + ' = ' + mm });
      } else {
        steps.push({ t: 'start', at: a, text: t.n + '<b>ไม่ได้เริ่มที่เลข 0</b> ปลายซ้ายอยู่ที่เท่าไร', fields: f(a), ok: 'ปลายซ้ายอยู่ที่ ' + cmm(a), hint: function (v) { return a % 10 ? readHint(v, a) : v[0] !== a / 10 ? 'ดูเส้นประที่ปลายซ้าย ว่าลงมาตรงกับเลขไหน' : 'ตรงกับเลข ' + a / 10 + ' พอดี ไม่มีช่องเล็กเกินมา ใส่ 0 มม.'; }, why: a % 10 ? 'ปลายเลยเลข ' + Math.floor(a / 10) + ' มา ' + a % 10 + ' ช่องเล็ก' : 'ตรงกับเลข ' + a / 10 + ' พอดี' });
        steps.push({ t: 'end', at: b, text: 'ปลายขวาอยู่ที่เท่าไร', fields: f(b), ok: 'ปลายขวาอยู่ที่ ' + cmm(b), hint: function (v) { return br ? readHint(v, b) : v[0] !== bcm ? 'ดูเส้นประที่ปลายขวา ว่าลงมาตรงกับเลขไหน' : 'ตรงกับเลขพอดี ใส่ 0 มม.'; }, why: br ? 'ปลายเลยเลข ' + bcm + ' มา ' + br + ' ช่องเล็ก' : 'ตรงกับเลข ' + bcm + ' พอดี' });
        steps.push({ t: 'sub', text: 'ความยาวจริงคือ ปลายขวาลบปลายซ้าย ' + cmm(b) + ' − ' + cmm(a) + ' = ?', fields: f(mm), hint: 'ไม่ได้เริ่มที่ 0 จึงต้องเอาส่วนที่เกินทางซ้ายออก ลบ ซม. กับ ซม. และ มม. กับ มม.', why: 'เพราะ ' + b + ' มม. − ' + a + ' มม. = ' + mm + ' มม.' });
      }
      var lens = Lens('x', 146, 105, Y - 46);
      if (level !== 'easy') steps.forEach(function (s) { if (s.at !== undefined) s.bind = lens.bind; });
      return { key: t.n + a + '-' + mm, head: 'วัดความยาว' + t.n, steps: steps, off0: off, sum: t.n + 'ยาว ' + cmm(mm), more: hard ? cmm(b) + ' − ' + cmm(a) + ' = ' + cmm(mm) : r ? 'เท่ากับ ' + mm + ' มม.' : 'เท่ากับ ' + mm + ' มม. (1 ซม. = 10 มม.)',
        view: function (s, st) { return lengthView(t, mm, X0 + a, off, s, st, level, lens); } };
    };
  }
  function lengthView(t, mm, x0, off, s, st, level, lens) { // x0 = ปลายซ้ายของของ (มม.) ข้อที่ไม่ได้เริ่มที่ 0 ของจะเลื่อนไปทางขวา ให้เห็นเลข 0 ด้วย
    var al = s && s.t === 'align', L = x0 * K, R = (x0 + mm) * K, zs = (x0 + off) * K, H = 202;
    var base = '<g transform="translate(' + L + ' ' + (Y - 2 + (t.b || 0)) + ')">' + t.d(mm * K) + '</g>';
    var rl = '<g data-ruler class="' + (al ? 'rl-grab' : '') + '" transform="translate(' + zs + ' ' + Y + ')">' + ruler() + (al ? '<g class="rl-hand"><circle cx="' + 55 * K + '" cy="76" r="15" fill="#fff" stroke="#D9A514" stroke-width="2"/><path d="M' + (55 * K - 10) + ' 76h20m-14 -5l-6 5l6 5m8 -10l6 5l-6 5" stroke="#6B5300" stroke-width="2.500" fill="none"/></g>' : '') + '</g>';
    function guide(x) { return '<path d="M' + x + ' 26V' + (Y + 40) + '" stroke="#D92D20" stroke-width="2" stroke-dasharray="6 5"/>'; }
    var gl = al ? guide(L) : !s ? guide(L) + guide(R) : s.t === 'start' ? guide(L) : s.t === 'sub' ? guide(L) + guide(R) : guide(R);
    // แว่นขยาย: ซูมตรงปลายที่กำลังอ่าน พอผิดจะเขียนเลขนับช่องเล็กให้
    var zoom = '', fr = '';
    if (s && s.at !== undefined && level !== 'easy') {
      var x = zs + s.at * K, c = Math.floor(s.at / 10), num = '', i, x1 = zs + c * 10 * K;
      if (st.hint && st.wrong) for (i = 1; i <= s.at % 10; i++) num += '<circle cx="' + (x1 + (i - .5) * K) + '" cy="' + (Y + 19.500) + '" r="2.400" fill="#FB8500"/><text x="' + (x1 + (i - .5) * K) + '" y="' + (Y + 20.800) + '" font-size="3.800" font-weight="700" fill="#fff" text-anchor="middle">' + i + '</text>';
      lens.at(s, st, x1 - 48, zs - 48, zs + RL * K - 98); fr = lens.frame();
      zoom = lens.zoom(base + '<g transform="translate(' + zs + ' ' + Y + ')">' + ruler() + '</g>' + num + '<path d="M' + x + ' ' + (Y - 44) + 'v76" stroke="#D92D20" stroke-width=".9" stroke-dasharray="3 2"/>', '', 'แว่นขยายตรงปลาย');
    }
    return '<svg class="sg-svg rl-svg' + (al ? ' rl-x' : '') + '" viewBox="0 0 ' + W * K + ' ' + H + '" role="img" aria-label="' + t.n + 'กับไม้บรรทัด">' + base + rl + gl + fr + '</svg>' +
      (al ? '<div class="rl-nudge"><button class="btn alt" data-nudge="-1" aria-label="เลื่อนซ้าย 1 มิลลิเมตร">◀</button><span>เลื่อนทีละ 1 มม.</span><button class="btn alt" data-nudge="1" aria-label="เลื่อนขวา 1 มิลลิเมตร">▶</button></div>' : '') + zoom;
  }

  /* ==================== วัดส่วนสูง ==================== */
  var C = 2.5, VW = 480, FLOOR = 440, MAXH = 170; // 1 ซม. = 2.5 หน่วย พื้นอยู่ที่ y = 440
  var KIDS = [['มะลิ', '#3B2A20', '#F28B9B', '#5B6EE1', 1], ['ต้นกล้า', '#2B2B2B', '#4CA6A8', '#3F4A5A', 0], ['ข้าวปั้น', '#5A3A22', '#F4B400', '#2F6FB5', 0], ['น้ำหวาน', '#2B1D16', '#C77DDB', '#8A5FBF', 1], ['ภูผา', '#1F1F1F', '#E76F51', '#4A5568', 0], ['ใบบัว', '#6B4226', '#7CC464', '#2A7F62', 1]]
    .map(function (a) { return { n: a[0], hair: a[1], top: a[2], low: a[3], long: a[4] }; });
  function yOf(cm) { return FLOOR - cm * C; }
  function kidSvg(k, h, x, base) { // ยอดผมอยู่ที่ base + h พอดี
    var u = h * C, y = yOf(base), t = y - u, r = u * .115, cy = t + r + 1, by = cy + r * .9, sk = '#F5CBA7';
    return '<g>' + (k.long ? '<path d="M' + (x - r * 1.08) + ' ' + cy + 'v' + r * 1.500 + 'q' + r * 1.080 + ' ' + r * .5 + ' ' + r * 2.160 + ' 0v' + -r * 1.500 + 'z" fill="' + k.hair + '"/>' : '') +
      '<rect x="' + (x - u * .075) + '" y="' + (y - u * .38) + '" width="' + u * .06 + '" height="' + u * .36 + '" fill="' + k.low + '"/><rect x="' + (x + u * .015) + '" y="' + (y - u * .38) + '" width="' + u * .06 + '" height="' + u * .36 + '" fill="' + k.low + '"/>' +
      '<path d="M' + (x - u * .1) + ' ' + y + 'q0 ' + -u * .035 + ' ' + u * .05 + ' ' + -u * .035 + 'h' + u * .045 + 'v' + u * .035 + 'zM' + (x + u * .1) + ' ' + y + 'q0 ' + -u * .035 + ' ' + -u * .05 + ' ' + -u * .035 + 'h' + -u * .045 + 'v' + u * .035 + 'z" fill="#444"/>' +
      '<path d="M' + (x - u * .1) + ' ' + (by + u * .05) + 'l' + -u * .045 + ' ' + u * .25 + 'M' + (x + u * .1) + ' ' + (by + u * .05) + 'l' + u * .045 + ' ' + u * .25 + '" stroke="' + sk + '" stroke-width="' + u * .045 + '" stroke-linecap="round"/>' +
      '<path d="M' + (x - u * .115) + ' ' + by + 'h' + u * .23 + 'l' + u * .015 + ' ' + (y - u * .33 - by) + 'h' + -u * .26 + 'z" fill="' + k.top + '"/>' +
      '<circle cx="' + x + '" cy="' + cy + '" r="' + r + '" fill="' + sk + '"/><path d="M' + (x - r * 1.05) + ' ' + (cy + r * .05) + 'Q' + (x - r) + ' ' + t + ' ' + x + ' ' + t + 'Q' + (x + r) + ' ' + t + ' ' + (x + r * 1.05) + ' ' + (cy + r * .05) + 'Q' + (x + r * .3) + ' ' + (cy - r * .55) + ' ' + (x - r * 1.05) + ' ' + (cy + r * .05) + 'z" fill="' + k.hair + '"/>' +
      '<circle cx="' + (x - r * .38) + '" cy="' + (cy + r * .2) + '" r="' + r * .1 + '" fill="#222"/><circle cx="' + (x + r * .38) + '" cy="' + (cy + r * .2) + '" r="' + r * .1 + '" fill="#222"/><path d="M' + (x - r * .3) + ' ' + (cy + r * .5) + 'q' + r * .3 + ' ' + r * .28 + ' ' + r * .6 + ' 0" stroke="#B4533C" stroke-width="' + r * .1 + '" fill="none"/></g>';
  }
  window.KidArt = { kids: KIDS, svg: kidSvg, yOf: yOf }; // ใช้ในเกมเรียงลำดับ (sort.js) ด้วย
  function chart() {
    var s = '<rect x="26" y="' + (yOf(MAXH) - 4) + '" width="74" height="' + (MAXH * C + 4) + '" rx="6" fill="#FFE08A" stroke="#D9A514" stroke-width="2"/>';
    for (var c = 0; c <= MAXH; c++) s += '<path d="M100 ' + yOf(c) + 'h' + -(c % 10 === 0 ? 26 : c % 5 === 0 ? 19 : 12) + '" stroke="#3A2E05" stroke-width="' + (c % 10 === 0 ? 1.800 : .8) + '"/>';
    for (c = 0; c <= MAXH - 5; c += 10) s += '<text x="70" y="' + (yOf(c) + (c ? 6 : -1)) + '" font-size="17" font-weight="700" fill="#3A2E05" text-anchor="end">' + c + '</text>';
    return s;
  }
  function board(top) { return '<g data-board transform="translate(0 ' + yOf(top) + ')"><rect x="96" y="-60" width="300" height="76" fill="transparent"/><path d="M96 0h270v-13h-250v-24h-20z" fill="#B7791F"/><path d="M100 0h270" stroke="#D92D20" stroke-width="2"/></g>'; }

  function height(level) {
    return function (i) {
      var hard = level === 'hard', two = level === 'mid' ? i % 2 === 1 : hard ? i === 4 : i === 4, conv = hard && (i === 1 || i === 3), step = level === 'easy' ? 5 : 1;
      var ks = KIDS.slice().sort(function () { return Math.random() - .5; }), a = ks[0], b = ks[1], ha, hb, box = 0, up = 0;
      do { ha = rnd((conv ? 105 : 85) / step, 145 / step) * step; hb = rnd(85 / step, 145 / step) * step; } while (Math.abs(ha - hb) < 3 || Math.abs(ha - hb) > 30 || (level !== 'easy' && ha % 10 === 0) || (level === 'easy' && ha % 10 && i < 2));
      if (hard && !two && !conv) { box = one([10, 15, 20]); }
      var top = box + ha, st0 = Math.min(MAXH - 6, top + rnd(9, 24)), bd = st0, steps = [], T = ha > hb ? a : b, S = ha > hb ? b : a, df = Math.abs(ha - hb);
      function read(k, h, who) {
        var ten = Math.floor(h / 10) * 10;
        return { t: 'read', at: h, who: who, text: 'ขอบไม้ตรงกับเลขไหน ' + (box ? 'จากพื้นถึงหัวกี่เซนติเมตร' : k.n + 'สูงกี่เซนติเมตร'), fields: [{ u: 'ซม.', ans: h }], ok: box ? 'จากพื้นถึงหัว ' + h + ' ซม.' : k.n + 'สูง ' + h + ' ซม.',
          hint: h % 10 ? 'ขอบไม้อยู่เหนือเลข ' + ten + ' นับช่องเล็กขึ้นไปทีละ 1 ซม.' + (h % 10 >= 5 ? ' ขีดกลางคือ ' + (ten + 5) : '') : 'ดูเส้นสีแดง ว่าตรงกับเลขไหน',
          why: h % 10 ? 'เพราะเลยเลข ' + ten + ' มา ' + h % 10 + ' ช่องเล็ก' : 'เพราะเส้นสีแดงตรงกับเลข ' + h };
      }
      steps.push({ t: 'board', text: 'เลื่อนไม้ลงมาให้<b>แตะหัว</b>' + a.n + 'พอดี', btn: '✔ แตะหัวแล้ว', ok: 'ไม้แตะหัวพอดี',
        check: function () { return bd === top || 'ไม้ยัง<b>ลอยอยู่เหนือหัว</b> เลื่อนลงอีกจนแตะหัว'; }, solve: function () { bd = top; }, why: 'ไม้ต้องแตะหัวพอดีแบบนี้', done: function () { bd = top; },
        bind: function (app) {
          var svg = app.querySelector('.hg-svg'), g = app.querySelector('[data-board]');
          function put(v) { bd = clamp(v, top, MAXH - 6); g.setAttribute('transform', 'translate(0 ' + yOf(bd) + ')'); }
          drag(svg, g, function () { return bd; }, function (from, dx, dy) { put(from - dy / C); }, function () { put(bd - top < 1.6 ? top : Math.round(bd)); });
          app.querySelectorAll('[data-nudge]').forEach(function (n) { n.onclick = function () { put(Math.round(bd) + +n.getAttribute('data-nudge')); }; });
        } });
      steps.push(read(a, top, 0));
      if (box) {
        steps.push({ t: 'box', text: a.n + 'ยืนอยู่บนกล่อง กล่องสูงกี่เซนติเมตร', fields: [{ u: 'ซม.', ans: box }], ok: 'กล่องสูง ' + box + ' ซม.', hint: 'ดูเส้นสีแดงที่ขอบบนของกล่อง ว่าตรงกับเลขไหน', why: 'ขอบบนของกล่องอยู่ที่ ' + box });
        steps.push({ t: 'calc', text: a.n + 'สูงจริงเท่าไร ' + top + ' − ' + box + ' = ?', fields: [{ u: 'ซม.', ans: ha }], hint: 'ต้องเอาความสูงของกล่องออก เพราะวัดจากเท้าถึงหัว', why: 'เพราะ ' + top + ' − ' + box + ' = ' + ha });
      }
      if (conv) steps.push({ t: 'conv', text: ha + ' ซม. เท่ากับกี่เมตร กี่เซนติเมตร (100 ซม. = 1 เมตร)', fields: [{ u: 'เมตร', ans: 1 }, { u: 'ซม.', ans: ha - 100 }], hint: 'แยก ' + ha + ' เป็น 100 กับ ' + (ha - 100), why: 'เพราะ 100 ซม. คือ 1 เมตร เหลืออีก ' + (ha - 100) + ' ซม.' });
      if (two) {
        steps.push(read(b, hb, 1));
        steps.push({ t: 'who', text: a.n + 'สูง ' + ha + ' ซม. ' + b.n + 'สูง ' + hb + ' ซม. ใครสูงกว่า', choices: [{ v: 'a', h: a.n }, { v: 'b', h: b.n }], ans: ha > hb ? 'a' : 'b', ok: 'ใช่แล้ว ' + T.n + 'สูงกว่า', hint: 'เทียบเลขสองตัว ตัวไหนมากกว่า คนนั้นสูงกว่า', why: 'เพราะ ' + Math.max(ha, hb) + ' มากกว่า ' + Math.min(ha, hb) });
        steps.push({ t: 'calc', text: 'สูงกว่ากันเท่าไร ' + Math.max(ha, hb) + ' − ' + Math.min(ha, hb) + ' = ?', fields: [{ u: 'ซม.', ans: df }], hint: 'นับเพิ่มจาก ' + Math.min(ha, hb) + ' ไปถึง ' + Math.max(ha, hb), why: 'เพราะ ' + Math.max(ha, hb) + ' − ' + Math.min(ha, hb) + ' = ' + df });
      }
      var lens = Lens('y', 72, 44, 40);
      steps.forEach(function (s) { if (s.t === 'read' || s.t === 'box') s.bind = lens.bind; });
      return { key: a.n + ha + '/' + box, head: 'วัดส่วนสูง' + (two ? ' ' + a.n + 'กับ' + b.n : a.n), steps: steps, box: box, top: top,
        sum: two ? T.n + 'สูงกว่า' + S.n + ' ' + df + ' ซม.' : a.n + 'สูง ' + ha + ' ซม.', more: conv ? ha + ' ซม. = 1 เมตร ' + (ha - 100) + ' ซม.' : box ? top + ' − ' + box + ' = ' + ha : two ? Math.max(ha, hb) + ' − ' + Math.min(ha, hb) + ' = ' + df : 'วัดจากเท้าถึงหัว',
        view: function (s, st) {
          var on = s && s.t === 'board', wb = s && s.who === 1, xa = two ? 210 : 235, y = s && s.t === 'box' ? box : wb ? hb : bd, noBoard = s && (s.t === 'box' || s.t === 'who'), body;
          body = '<rect x="0" y="' + FLOOR + '" width="' + VW + '" height="16" fill="#C9A36B"/>' + chart() + (box ? '<rect x="150" y="' + yOf(box) + '" width="170" height="' + box * C + '" fill="#D9B27C" stroke="#A9793B" stroke-width="2"/>' : '') + kidSvg(a, ha, xa, box) + (two ? kidSvg(b, hb, 345, 0) : '');
          var brd = noBoard ? (s.t === 'box' ? '<path d="M100 ' + yOf(box) + 'h230" stroke="#D92D20" stroke-width="2"/>' : '') : board(y);
          var tag = two ? '<text class="wg-t" x="' + xa + '" y="474" font-size="19" font-weight="700" text-anchor="middle">' + a.n + '</text><text class="wg-t" x="345" y="474" font-size="19" font-weight="700" text-anchor="middle">' + b.n + '</text>' : '<text class="wg-t" x="235" y="474" font-size="19" font-weight="700" text-anchor="middle">' + a.n + '</text>';
          var zoom = '', num = '', fr = '';
          if (s && (s.t === 'read' || s.t === 'box')) {
            var v = s.t === 'box' ? box : s.at, ten = Math.floor(v / 10) * 10;
            if (st.hint && st.wrong) for (var j = 1; j <= v % 10; j++) num += '<circle cx="104" cy="' + yOf(ten + j - .5) + '" r="1.200" fill="#FB8500"/><text x="104" y="' + (yOf(ten + j - .5) + .7) + '" font-size="1.900" font-weight="700" fill="#fff" text-anchor="middle">' + j + '</text>';
            lens.at(s, st, yOf(ten + 10) - 9, yOf(MAXH) - 5, FLOOR - 36); fr = lens.frame();
            zoom = lens.zoom(chart() + brd.replace(' data-board', '') + num + '<path d="M72 ' + yOf(v) + 'h60" stroke="#D92D20" stroke-width=".9"/>', ' hg-zoom', 'แว่นขยายตรงขอบไม้');
          }
          return '<div class="hg-row"><svg class="sg-svg hg-svg' + (on ? ' rl-y' : '') + '" viewBox="0 0 ' + VW + ' 482" role="img" aria-label="ที่วัดส่วนสูง">' + body + brd.replace('data-board', 'data-board class="' + (on ? 'rl-grab' : '') + '"') + tag + fr + '</svg>' +
            (on ? '<div class="rl-nudge hg-nudge"><button class="btn alt" data-nudge="1" aria-label="เลื่อนขึ้น 1 เซนติเมตร">▲</button><span>ทีละ 1 ซม.</span><button class="btn alt" data-nudge="-1" aria-label="เลื่อนลง 1 เซนติเมตร">▼</button></div>' : zoom) + '</div>';
        } };
    };
  }

  function lv(name, icon, desc, make) { return { name: name, icon: icon, desc: desc, make: make }; }
  window.Games = window.Games || {};
  window.Games.ruler = window.StepGame({
    icon: '📏', title: 'วัดความยาวและส่วนสูง', log: 'ไม้บรรทัด', wide: true,
    intro: 'รอบละ 5 ข้อ • เริ่มวัดที่ <b>เลข 0</b> เสมอ • 1 ซม. = 10 มม. • 100 ซม. = 1 เมตร',
    note: '📱 ไม้บรรทัดในจอย่อขยายตามขนาดจอ จึงไม่เท่าของจริง อย่าเอาไปวัดของจริงนะ',
    tip: 'ลองหยิบไม้บรรทัดจริงมาวัดดินสอของตัวเองดูนะ',
    modes: [
      { id: 'len', name: 'วัดความยาว', icon: '📏', levels: { easy: lv('ง่าย', '🐣', 'เซนติเมตรเต็ม', length('easy')), mid: lv('กลาง', '🐥', 'เซนติเมตรกับมิลลิเมตร', length('mid')), hard: lv('ยาก', '🦊', 'ไม่ได้เริ่มที่เลข 0', length('hard')) } },
      { id: 'hgt', name: 'วัดส่วนสูง', icon: '🧍', levels: { easy: lv('ง่าย', '🐣', 'เลขลงตัวที่ 5 กับ 10', height('easy')), mid: lv('กลาง', '🐥', 'ทุกเซนติเมตร ใครสูงกว่า', height('mid')), hard: lv('ยาก', '🦊', 'ยืนบนกล่อง และหน่วยเมตร', height('hard')) } }
    ]
  });
})();
