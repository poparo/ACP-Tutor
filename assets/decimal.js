// ทศนิยม Decimal Dash: อ่านจากภาพ เส้นจำนวน เรียงลำดับ แล้วคำนวณ
// ตัวเลขทุกตัวเก็บเป็นจำนวนเต็มคู่กับจำนวนตำแหน่ง [v, p] = v ÷ 10^p จึงไม่มีเศษเพี้ยน · ค่าของแต่ละระดับอยู่ใน data/games/decimal.json
(function () {
  'use strict';
  var Rnd = window.Rnd, TAG = { '+': 'บวก', '−': 'ลบ', '×': 'คูณ', '÷': 'หาร' };
  function p10(p) { return Math.pow(10, p); }
  function up(x, p) { return x[0] * p10(p - x[1]); } // ค่าเมื่อเขียนเป็น p ตำแหน่ง
  function trim(x) { var v = x[0], p = x[1]; while (p && v % 10 === 0) { v /= 10; p--; } return [v, p]; }
  function txt(x) { var s = String(x[0]), p = x[1]; while (s.length <= p) s = '0' + s; return p ? s.slice(0, -p) + '.' + s.slice(-p) : s; }
  function read(s) { var a = String(s).split('.'); return [Number((a[0] || '0') + (a[1] || '')), (a[1] || '').length]; }
  function same(a, b) { var p = Math.max(a[1], b[1]); return up(a, p) === up(b, p); }
  function num(a, b, p) { return Rnd.draw(function () { var v = Rnd.n(a * p10(p), b * p10(p)); return v > 0 && (!p || v % 10) && [v, p]; }, 'ทศนิยม'); } // ตำแหน่งสุดท้ายไม่ใช่ 0
  var MAKE = {
    read: function (L) { var b = Rnd.of(L.base), v = Rnd.n(1, b * L.max - 1); return v % b ? { key: b + ':' + v, base: b, ans: [v, b === 10 ? 1 : 2] } : null; },
    line: function (L) { var p = Rnd.of(L.places), from = Rnd.n(0, L.max * p10(p - 1) - 1), k = Rnd.n(1, 9); return { key: p + ':' + from + ':' + k, from: from, p: p, k: k, at: 0, ans: [from * 10 + k, p] }; },
    order: function (L) { // เลขใกล้กันที่จำนวนตำแหน่งไม่เท่ากัน เช่น 0.5 0.45 0.405
      var w = Rnd.n(0, L.max), l = [], P = Rnd.mix(L.places.concat(L.places)), i, x;
      for (i = 0; i < 4; i++) { x = num(w, w + 1, P[i % P.length]); if (x[0] >= (w + 1) * p10(x[1]) || l.some(function (y) { return same(x, y); })) return null; l.push(x); }
      if (l.every(function (y) { return y[1] === l[0][1]; })) return null;
      return { key: l.map(txt).join(), l: l, up: Math.random() < .5, put: [], ans: l };
    },
    pic: function (L) { var o = Rnd.of(L.ops), a = Rnd.n(1, 19), b = Rnd.n(1, 9), r = o === '+' ? a + b : a - b; return r > 0 && r <= 20 && a % 10 ? { key: a + o + b, a: [a, 1], b: [b, 1], op: o, ans: [r, 1] } : null; },
    calc: function (L) {
      var o = Rnd.of(L.ops), a, b, r, p, s;
      if (o === '×' || o === '÷') { // [ตำแหน่งของตัวแรก, ตำแหน่งของตัวที่สอง] ถ้าหาร ตัวแรกคือคำตอบ
        s = Rnd.of(o === '×' ? L.mul : L.div); a = num(L.mulFrom || 1, L.mulTo, s[0]); b = [Rnd.n(2, 9), s[1]];
        if (a[0] > 199) return null;
        r = [a[0] * b[0], a[1] + b[1]]; if (o === '÷') { p = r; r = a; a = trim(p); }
        return { key: txt(a) + o + txt(b), a: a, b: b, op: o, ans: r };
      }
      s = Rnd.of(L.places); a = num(0, L.max, s[0]); b = num(0, L.max, s[1]); if (o === '+' && Math.random() < .5) { p = a; a = b; b = p; }
      p = Math.max(a[1], b[1]); r = up(a, p) + (o === '+' ? 1 : -1) * up(b, p);
      return r > 0 ? { key: txt(a) + o + txt(b), a: a, b: b, op: o, ans: [r, p] } : null;
    }
  };
  function make(R) { return Rnd.draw(function () { var q = MAKE[R.L.kind](R.L); if (q) q.kind = R.L.kind; return q; }, 'decimal ' + R.L.desc); }
  function sum(q) { return txt(q.a) + ' ' + q.op + ' ' + txt(q.b); }
  /* ---------- ภาพ ---------- */
  function wholes(n, base, on, name) { // หลายแผ่น แผ่นละ 1 หน่วย
    var h = '', i; function sheet(k) { return Rnd.cells(10, base / 10, function (c) { return on(k * base + (base === 100 ? c % 10 * 10 + Math.floor(c / 10) : c)); }, name); }
    for (i = 0; i < n; i++) h += sheet(i);
    return '<div class="de-pics' + (base === 100 ? ' de-sq' : '') + (n > 1 ? ' de-2' : '') + '">' + h + '</div>';
  }
  function pic(q) {
    if (q.kind === 'read') return wholes(Math.ceil(q.ans[0] / q.base), q.base, function (i) { return i < q.ans[0] && 'fa-a'; }, 'ภาพที่ระบายสี');
    var a = q.a[0], b = q.b[0], plus = q.op === '+', n = plus ? a + b : a;
    return wholes(Math.ceil(n / 10), 10, function (i) { return plus ? i < a ? 'fa-a' : i < n && 'fa-b' : i < a - b ? 'fa-a' : i < a && 'fa-out'; }, plus ? 'สองสีรวมกัน' : 'ส่วนที่เอาออกเป็นสีจาง') +
      '<p class="fa-key">' + (plus ? '<i class="fa-ka"></i> ' + txt(q.a) + ' <i class="fa-kb"></i> ' + txt(q.b) : '<i class="fa-ko"></i> เอาออก ' + txt(q.b)) + '</p>';
  }
  /* เส้นจำนวน: ความสูงของขีดบอกค่าเหมือนไม้บรรทัด จำนวนเต็มสูงสุด แล้ว 0.1 0.01 0.001 เตี้ยลงตามลำดับ
     โจทย์ 1 ตำแหน่ง = เส้นเดียวระหว่างจำนวนเต็ม · โจทย์ 2 (3) ตำแหน่ง = 2 (3) เส้น เส้นบนสุดเป็นจำนวนเต็มเสมอ แล้วขยายทีละ 1 ช่องลงมา ลากที่เส้นล่างสุด */
  var TICK = [[22, 18], [14, 13], [8, 8], [5, 5]], ZOOM = 86, LAST = 126; // ขีดยาวขึ้นไปและลงมาจากเส้นเท่าไร, ความสูงของเส้นที่ขยายต่อ, ความสูงของเส้นที่ลาก
  function name(v, p) { return txt(trim([v, p])); } // จุดเดียวกันเขียนเหมือนกันทุกเส้น เช่น 1.0 เขียน 1
  function axis(from, p, y, label) { // เส้น 10 ช่อง ช่องละ 1 ของตำแหน่งที่ p
    var s = '<path d="M20 ' + y + 'H340" class="de-ax"/>', i, k;
    for (i = 0; i <= 10; i++) { k = trim([from * 10 + i, p])[1]; s += '<path d="M' + (20 + i * 32) + ' ' + (y - TICK[k][0]) + 'V' + (y + TICK[k][1]) + '" class="de-tk de-t' + k + '"/>'; }
    return s + '<text x="20" y="' + label + '" text-anchor="middle">' + name(from, p - 1) + '</text><text x="340" y="' + label + '" text-anchor="middle">' + name(from + 1, p - 1) + '</text>';
  }
  /* ของจริง: โจทย์ 1 ตำแหน่ง = ไม้บรรทัด (ซม.) · 2 ตำแหน่ง = ตลับเมตร แถบบนเห็นทั้งเมตร แว่นขยายส่อง 10 ซม. ลงมาให้ลาก
     แว่นขยายเป็นภาพขยายของสายจริง เลขและขีดเหมือนแถบบนทุกอย่างแค่ใหญ่ขึ้น BIG เท่า · โจทย์ 3 ตำแหน่งยังเป็นเส้นจำนวน (REAL = ใช้ของจริงถึงกี่ตำแหน่ง) */
  var REAL = 2, CUT = [30, 19, 11, 6], BODY = 56, BIG = 1.35, NAMES = ['', 'ไม้บรรทัด', 'ตลับเมตร', 'ตลับเมตร']; // ขีดยาวลงมาเท่าไร (เมตร 10 ซม. 1 ซม. 1 มม.), ความสูงของสาย
  function real(q) { return q.p <= REAL; }
  function unit(q) { return !real(q) ? '' : q.p === 1 ? ' ซม.' : ' เมตร'; }
  function parts(q) { // 1.48 เมตร = 1 เมตร 48 ซม. บอกหลังตอบถูกหรือผิดครั้งที่สอง ไม่บอกก่อน เพราะเลขท้ายคือช่องที่ต้องนับ
    var v = q.ans[0], l = q.p === 1 ? [[Math.floor(v / 10), 'ซม.'], [v % 10, 'มม.']] : [[Math.floor(v / p10(q.p)), 'เมตร'], [Math.floor(v / p10(q.p - 2)) % 100, 'ซม.'], [q.p > 2 ? v % 10 : 0, 'มม.']];
    return txt(q.ans) + unit(q) + ' = ' + l.filter(function (x) { return x[0]; }).map(function (x) { return x.join(' '); }).join(' ');
  }
  function start(q) { // ชื่อของขีดแรกในแว่นขยาย ตามที่เห็นบนสาย
    var c = q.from * p10(2) / p10(q.p - 1); return q.p === 1 ? String(q.from) : c % 100 ? c % 100 + '\u00a0ซม.' : c ? c / 100 + '\u00a0เมตร' : '0';
  }
  function edge(h) { return [1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return 'l' + (i % 2 ? -4 : 4) + ' ' + h / 8; }).join(''); } // ขอบหยัก = ยังมีต่อ
  function ruler(from) { // ไม้บรรทัด 1 ซม. ขอบบนอยู่ที่ 78
    var s = '<path d="M' + (from ? -5 : 2) + ' 78H365' + edge(BODY) + 'H' + (from ? -5 : 2) + (from ? edge(-BODY) : '') + 'Z" class="de-body"/>', i;
    for (i = 0; i <= 10; i++) s += '<path d="M' + (20 + i * 32) + ' 78v' + CUT[i % 10 ? 1 : 0] + '" class="de-cm de-t' + (i % 10 ? 1 : 0) + '"/>';
    return s + '<text x="20" y="128" text-anchor="middle" class="de-n">' + from + '</text><text x="340" y="128" text-anchor="middle" class="de-n">' + (from + 1) + '</text><text x="180" y="126" text-anchor="middle" class="de-n de-u">เซนติเมตร (ซม.)</text>';
  }
  function strip(from, p, y, z, fine) { // สายวัด 10 ช่อง ขอบบนอยู่ที่ y · z = ขยายกี่เท่า · fine = มีขีดย่อยของชั้นถัดไปด้วย
    var h = BODY * z, big = z > 1, s, i, x, k, v, c, d = '';
    // ปลายที่เลข 0 มีขอเหล็ก เลข 0 จึงเลื่อนขวาให้พ้นขอ · ในแว่นขยายสายเต็มแว่น ไม่มีขอบหยัก
    s = '<path d="M' + (from ? big ? -8 : -5 : 20) + ' ' + y + (big ? 'H368v' + h : 'H365' + edge(h)) + 'H' + (from ? big ? '-8' : '-5' + edge(-h) : 20) + 'Z" class="de-body"/>' + (from ? '' : '<path d="M13 ' + (y - 3) + 'h7v' + (h + 6) + 'h-7z" class="de-hook"/>');
    if (fine) { for (i = 1; i < 100; i++) if (i % 10) d += 'M' + (20 + i * 3.2).toFixed(1) + ' ' + y + 'v' + CUT[p + 1] * z; s += '<path d="' + d + '" class="de-cm de-fine"/>'; }
    for (i = 0; i <= 10; i++) {
      x = 20 + i * 32; v = from * 10 + i; k = trim([v, p])[1];
      s += '<path d="M' + x + ' ' + y + 'v' + CUT[k] * z + '" class="de-cm de-t' + k + ' de-red"/>';
      if (!k) { c = v / p10(p); s += '<text x="' + (c ? x : 31) + '" y="' + (y + 50 * z) + '" text-anchor="middle" class="de-n de-m' + (big ? ' de-lg' : ' de-sm') + '">' + (c ? c + ' ม.' : 0) + '</text>'; }
      else if (k === 1 || p === 3 && k === 2 || p === 2 && fine) s += '<text x="' + x + '" y="' + (y + (CUT[k] + 13) * z) + '" text-anchor="middle" class="de-n' + (big && k === 1 || p === 3 ? '' : ' de-xs') + '">' + v * p10(2) / p10(p) % 100 + '</text>';
    }
    return s;
  }
  function tape(q) { // แถบบนสุดกับแว่นขยายทุกชั้น ชั้นสุดท้ายเป็นชั้นที่ลาก
    if (q.p === 1) return ruler(q.from);
    var s = '', i, y, x, last, z, top, g;
    function cell(i) { return Math.floor(q.from / p10(q.p - 1 - i)); } // แถบที่ i เริ่มที่ช่องนี้ แล้วแถบถัดไปขยายช่อง cell(i + 1)
    for (i = 0; i < q.p; i++) {
      y = pane(i); last = i === q.p - 1; z = i ? BIG : 1; top = y + (last ? 78 : 8);
      g = '<rect x="-8" y="' + y + '" width="376" height="' + (top - y + BODY * z + 10) + '" rx="12" class="de-glass';
      s += (i ? g + ' de-pan"/>' : '') + strip(cell(i), i + 1, top, z, !last) + (i ? g + ' de-rim"/>' : '');
      if (last) return s;
      x = 2 + cell(i + 1) % 10 * 32; // กรอบแว่นคร่อมขีดหัวท้ายพร้อมตัวเลขของช่องที่ขยาย
      s += '<path d="M' + x + ' ' + (top + BODY * z + 5) + 'h68L366 ' + (pane(i + 1) + 4) + 'H-6Z" class="de-fan"/><rect x="' + x + '" y="' + (top - 5) + '" width="68" height="' + (BODY * z + 10) + '" rx="7" class="de-lens"/>';
    }
  }
  function pane(i) { return i && 8 + BODY + 24 + (i - 1) * (8 + BODY * BIG + 24); } // แว่นชั้นที่ i เริ่มที่ความสูงนี้
  function lineTop(q) { return real(q) ? pane(q.p - 1) : (q.p - 1) * ZOOM; } // เส้นที่ลากเริ่มที่ความสูงนี้ของภาพ
  function lineSvg(q, R) { // ลูกศรลากได้
    var s = real(q) ? tape(q) : '', i, y, f, x, h = Math.ceil(lineTop(q) + (!real(q) ? LAST : q.p > 1 ? 90 + BODY * BIG : 142));
    for (i = real(q) ? q.p : 1; i < q.p; i++) { // เส้นที่ i แบ่งถึงตำแหน่งที่ i ช่องที่ f ขยายเป็นเส้นถัดไป
      y = (i - 1) * ZOOM; f = Math.floor(q.from / p10(q.p - 1 - i)); x = 20 + f % 10 * 32;
      s += '<path d="M' + x + ' ' + (y + 48) + 'H' + (x + 32) + 'L358 ' + (y + ZOOM + 1) + 'H2Z" class="de-fan"/><rect x="2" y="' + (y + ZOOM) + '" width="356" height="' + ((i === q.p - 1 ? LAST : ZOOM) - 1) + '" rx="8" class="de-pan"/>' +
        axis(Math.floor(f / 10), i, y + 48, y + 20) + '<path d="M' + x + ' ' + (y + 48) + 'h32" class="de-seg"/>';
    }
    return '<svg class="mg de-line' + (q.p > 1 ? ' de-l' + q.p : '') + '" id="deline" viewBox="' + (real(q) ? '-10 0 380 ' : '0 0 360 ') + h + '" tabindex="0" role="slider" aria-label="ลูกศรบน' + (real(q) ? NAMES[q.p] : 'เส้นจำนวน') + '" aria-valuemin="0" aria-valuemax="10" aria-valuenow="' + q.at + '" aria-valuetext="ช่องที่ ' + q.at + '" data-ra="line">' + s +
      '<g transform="translate(0 ' + lineTop(q) + ')">' + (real(q) ? '' : axis(q.from, q.p, 78, 119)) +
      '<g id="dehand" class="de-hand' + (R.lock ? ' de-ok' : '') + '" transform="translate(' + (20 + q.at * 32) + ' 0)"><path d="M0 74L-17 44V12a6 6 0 0 1 6-6H11a6 6 0 0 1 6 6V44Z"/><path d="M-6 20V36M0 20V36M6 20V36" class="de-grip"/></g></g></svg>';
  }
  function column(q, R) { // ตั้งบวกลบ จุดตรงกัน
    var p = Math.max(q.a[1], q.b[1]);
    function row(x, o) { var t = txt(x).split('.'); return '<span>' + (o || '') + '</span><span>' + t[0] + '</span><b>' + (t[1] || R.tries && p ? '.' : '') + '</b><span class="de-dec">' + (t[1] || '') + (R.tries && x[1] < p ? '<i>' + '000'.slice(0, p - x[1]) + '</i>' : '') + '</span>'; }
    return '<div class="de-col" aria-hidden="true">' + row(q.a) + row(q.b, q.op) + '</div>';
  }
  window.Games = window.Games || {};
  window.Games.decimal = window.RoundGame({
    title: 'ทศนิยม', en: 'Decimal Dash', done: 'ครบ 5 ข้อแล้ว', max: 6,
    how: 'รู้จักทศนิยมจากภาพ ไม้บรรทัด และตลับเมตร แล้วลองคำนวณ',
    modes: [{ id: 'know', name: 'รู้จักทศนิยม', icon: '🔍' }, { id: 'calc', name: 'คำนวณ', icon: '🧮' }],
    make: make,
    bad: function (q, R) { return !MAKE[R.L.kind] ? 'ไม่มี kind นี้' : q.kind !== 'order' && txt(q.ans).length > 6 ? 'คำตอบยาวเกินช่อง ลด max หรือ mulTo' : ''; },
    fields: function (q) { return q.kind === 'line' || q.kind === 'order' ? [] : ['v']; },
    ask: function (q) {
      if (q.kind === 'read') return 'ส่วนที่ระบายสีคือเท่าไร';
      if (q.kind === 'line') return 'ลากลูกศรไปที่ <span class="rg-q">' + txt(q.ans) + '</span>' + unit(q);
      if (q.kind === 'order') return 'เรียงจาก<b class="de-dir">' + (q.up ? 'น้อยไปมาก' : 'มากไปน้อย') + '</b>';
      return '<span class="rg-q">' + sum(q) + ' = ?</span>';
    },
    view: function (q, R) {
      if (q.kind === 'line') return '<div class="fa-cuts">' + lineSvg(q, R) + '</div>';
      if (q.kind === 'order') {
        return '<div class="de-ord"><div class="de-slots">' + [0, 1, 2, 3].map(function (i) { var x = q.put[i]; return '<button type="button" class="rg-box' + (x == null ? '' : ' de-in') + '" data-ra="s' + i + '"' + (R.lock ? ' disabled' : '') + ' aria-label="ช่องที่ ' + (i + 1) + (x == null ? ' ยังว่าง' : ' ' + txt(q.l[x])) + '">' + (x == null ? '<small>ยังว่าง</small>' : txt(q.l[x])) + '</button>'; }).join('<i aria-hidden="true">' + (q.up ? '&lt;' : '&gt;') + '</i>') + '</div>' +
          '<div class="de-bank">' + q.l.map(function (x, i) { return '<button type="button" class="u-btn" data-ra="c' + i + '"' + (q.put.indexOf(i) >= 0 || R.lock ? ' disabled' : '') + '>' + txt(x) + '</button>'; }).join('') + '</div></div>';
      }
      var left = q.kind !== 'calc' ? pic(q) : q.op === '+' || q.op === '−' ? column(q, R) : '';
      return '<div class="rg-two"><section class="de-left">' + left + '<div class="fa-line">= ' + R.box('v', 'คำตอบ') + '</div></section><section class="rg-ans">' + R.pad({ dot: true }) + '</section></div>';
    },
    tip: function (q) {
      return { read: q.base === 10 ? '1 แท่งแบ่ง 10 ช่อง ช่องละ 0.1' : '1 แผ่นมี 100 ช่อง ช่องละ 0.01 แถวตั้งละ 0.1', line: !real(q) ? 'แตะหรือลากที่เส้นล่างสุด' : q.p > 1 ? 'แตะหรือลากในแว่นขยาย เลขบนสายเป็น\u00a0ซม.' : 'แตะหรือลากบนไม้บรรทัดได้เลย', order: 'แตะตัวเลขทีละตัว แตะในช่องเพื่อเอาออก', pic: '1 ช่องคือ 0.1 ครบ 10 ช่องเป็น 1', calc: q.op === '+' || q.op === '−' ? 'ตั้งให้จุดตรงกัน' : 'คิดเหมือนไม่มีจุดก่อน แล้วค่อยใส่จุด' }[q.kind];
    },
    btn: function (q) { return q.kind === 'order' && q.put.length < 4 ? '' : 'ตรวจคำตอบ'; },
    act: function (a, R) {
      var q = R.q, i = Number(a.charAt(1)); if (q.kind !== 'order') return;
      if (a.charAt(0) === 'c') q.put.push(i); else if (i < q.put.length) q.put.splice(i, 1); else return;
      R.msg = ''; R.yes = false; R.draw();
    },
    bind: function (app, R) {
      var q = R.q, svg = document.getElementById('deline'); if (!svg || R.lock) return;
      function to(k) { q.at = Math.max(0, Math.min(10, k)); document.getElementById('dehand').setAttribute('transform', 'translate(' + (20 + q.at * 32) + ' 0)'); }
      function clean() { R.msg = ''; R.yes = false; R.draw(); }
      Rnd.drag(svg, { down: function (x, y) { if (y < lineTop(q)) return false; to(Math.round((x - 20) / 32)); }, move: function (x) { to(Math.round((x - 20) / 32)); }, up: clean });
      svg.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); to(q.at + d); clean(); } });
    },
    check: function (q, R) {
      var p, v, a, b, i, k;
      if (q.kind === 'line') {
        if (q.at === q.k) return R.right('ถูกต้อง ' + (real(q) ? parts(q) : 'ตรงนี้คือ ' + txt(q.ans)));
        if (real(q)) return R.wrong(R.tries ? parts(q) + ' นับจาก\u00a0' + start(q) + ' ไปทางขวา\u00a0' + q.k + '\u00a0ช่อง' : (q.p > 1 ? 'ในแว่นขยาย' : 'ไม้บรรทัด') + 'ช่องละ ' + ['1 มม. คือ 0.1 ซม.', '1 ซม. คือ 0.01 เมตร', '1 มม. คือ 0.001 เมตร'][q.p - 1] + ' เริ่มนับจาก\u00a0' + start(q));
        return R.wrong(R.tries ? 'นับจาก ' + name(q.from, q.p - 1) + ' ไปทางขวา ' + q.k + ' ช่อง' : (q.p > 1 ? 'เส้นล่างสุด' : 'เส้นนี้') + 'แบ่ง 10 ช่อง ช่องละ ' + txt([1, q.p]) + ' เริ่มนับจาก ' + name(q.from, q.p - 1));
      }
      if (q.kind === 'order') {
        p = Math.max.apply(0, q.l.map(function (x) { return x[1]; })); v = q.put.map(function (i) { return up(q.l[i], p); });
        for (i = 0, k = -1; i < 3 && k < 0; i++) if (q.up ? v[i] > v[i + 1] : v[i] < v[i + 1]) k = i;
        if (k < 0) return R.right('ถูกต้อง ' + q.put.map(function (i) { return txt(q.l[i]); }).join(q.up ? ' &lt; ' : ' &gt; '));
        a = q.l[q.put[k]]; b = q.l[q.put[k + 1]];
        return R.wrong(R.tries ? 'เติม 0 ให้ตำแหน่งเท่ากันแล้วเทียบ ' + txt([up(a, p), p]) + ' กับ ' + txt([up(b, p), p]) : txt(a) + (q.up ? ' ไม่น้อยกว่า ' : ' ไม่มากกว่า ') + txt(b) + ' ลองเทียบทีละหลักจากซ้าย');
      }
      v = read(R.f.v);
      if (same(v, q.ans)) return R.right('ถูกต้อง ' + (q.kind === 'read' ? 'ระบาย ' + q.ans[0] + ' ช่อง คือ ' : sum(q) + ' = ') + txt(trim(q.ans)));
      if (q.kind === 'read') return R.wrong(R.tries ? (q.base === 10 ? 'ระบาย ' : 'นับรวมได้ ') + q.ans[0] + ' ช่อง ช่องละ ' + (q.base === 10 ? '0.1' : '0.01') : q.base === 10 ? 'นับช่องที่ระบาย ช่องละ 0.1' + (q.ans[0] > 10 ? ' แท่งที่เต็มคือ 1' : '') : 'แถวตั้งที่เต็มคือ 0.1 ช่องที่เหลือช่องละ 0.01' + (q.ans[0] > 100 ? ' แผ่นที่เต็มคือ 1' : ''));
      if (R.tries) return R.wrong(sum(q) + ' = ' + txt(trim(q.ans)));
      p = Math.max(q.a[1], q.b[1]);
      if (q.op === '+' || q.op === '−') return R.wrong(q.a[1] !== q.b[1] ? 'เติม 0 ให้ตำแหน่งเท่ากันก่อน ' + txt([up(q.a, p), p]) + ' ' + q.op + ' ' + txt([up(q.b, p), p]) : v[0] === trim(q.ans)[0] || v[0] === q.ans[0] ? 'ตัวเลขถูกแล้ว ดูตำแหน่งจุดอีกที' : 'ลอง' + TAG[q.op] + 'ใหม่ทีละหลัก เริ่มจากขวาสุด');
      if (q.op === '×') return R.wrong('คิด ' + q.a[0] + ' × ' + q.b[0] + ' ก่อน แล้วใส่จุดให้มีทศนิยม ' + (q.a[1] + q.b[1]) + ' ตำแหน่ง');
      R.wrong(q.b[1] ? 'เลื่อนจุดทั้งสองจำนวนเท่ากัน เป็น ' + txt(trim([up(q.a, Math.max(q.a[1], q.b[1])), Math.max(q.a[1], q.b[1]) - q.b[1]])) + ' ÷ ' + q.b[0] : 'ตั้งหาร แล้วใส่จุดของคำตอบให้ตรงกับจุดของตัวตั้ง');
    }
  });
})();
