/* เกมชั่งน้ำหนัก (ป.1): ข้างไหนหนักกว่า อ่านหน้าปัด กิโลกรัม ขีด กรัม หนักกว่ากันเท่าไร ใช้เครื่องเล่นใน stepgame.js
   1 กิโลกรัม = 10 ขีด = 1,000 กรัม • 1 ขีด = 100 กรัม   ในไฟล์นี้น้ำหนักทุกตัวเก็บเป็นกรัม */
(function () {
  'use strict';
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function one(l) { return l[rnd(0, l.length - 1)]; }
  function two(l) { var a = one(l), b; do { b = one(l); } while (b === a); return [a, b]; }
  function fmt(n) { return n >= 1000 ? Math.floor(n / 1000) + ',' + ('00' + n % 1000).slice(-3) : String(n); }
  function kk(g) { var k = Math.floor(g / 1000), h = g % 1000 / 100; return [k ? k + ' กก.' : '', h ? h + ' ขีด' : ''].filter(Boolean).join(' '); }
  function item(t) { return t.e + ' ' + t.n; }

  // เรียงจากเบาไปหนัก ขนาดรูปไม่ได้บอกน้ำหนัก (ลูกโป่งใหญ่แต่เบา)
  var RANK = [['🎈', 'ลูกโป่ง', 88], ['🍃', 'ใบไม้', 60], ['✏️', 'ดินสอ', 56], ['🥚', 'ไข่', 44], ['🍎', 'แอปเปิล', 52], ['📕', 'หนังสือ', 62], ['🧱', 'อิฐ', 56], ['🍉', 'แตงโม', 78]]
    .map(function (a, i) { return { e: a[0], n: a[1], s: a[2], r: i }; });
  function mk(l) { return l.map(function (a) { return { e: a[0], n: a[1], s: 62 }; }); }
  var FRUIT = mk([['🍎', 'แอปเปิล'], ['🍌', 'กล้วย'], ['🍊', 'ส้ม'], ['🥕', 'แครอท'], ['🍋', 'มะนาว'], ['🍅', 'มะเขือเทศ']]);
  var HEAVY = mk([['🍉', 'แตงโม'], ['🍍', 'สับปะรด'], ['🎃', 'ฟักทอง'], ['🥥', 'มะพร้าว'], ['🐟', 'ปลา'], ['🐱', 'แมว'], ['🐰', 'กระต่าย'], ['🐔', 'ไก่'], ['🦆', 'เป็ด']]);
  var LIGHT = mk([['🍞', 'ขนมปัง'], ['🥕', 'แครอท'], ['🍊', 'ส้ม'], ['🍌', 'กล้วย'], ['🌽', 'ข้าวโพด'], ['🍆', 'มะเขือยาว']]);

  /* ---------- ภาพ ---------- */
  function em(t, x, y, s) { return '<text x="' + x + '" y="' + y + '" font-size="' + (s || t.s) + '" text-anchor="middle">' + t.e + '</text>'; }
  var WCOL = { 1000: '#6D4C9F', 500: '#C2410C', 100: '#2A7F62', 50: '#9A6700' }, WSIZE = { 1000: 58, 500: 50, 100: 40, 50: 34 };
  function wname(g, gram) { return gram ? fmt(g) + ' กรัม' : g === 1000 ? '1 กก.' : g / 100 + ' ขีด'; }
  function iron(g, gram, x, y) { // ลูกตุ้ม กว้างตามน้ำหนัก (x = กลาง, y = ฐาน)
    var w = WSIZE[g], t = gram ? [fmt(g), 'กรัม'] : g === 1000 ? ['1', 'กก.'] : [g / 100, 'ขีด'];
    return '<g transform="translate(' + x + ' ' + y + ')"><rect x="' + -w * .16 + '" y="' + -w * 1.12 + '" width="' + w * .32 + '" height="' + w * .25 + '" rx="3" fill="' + WCOL[g] + '"/>' +
      '<path d="M' + -w * .38 + ' ' + -w * .92 + 'h' + w * .76 + 'l' + w * .12 + ' ' + w * .92 + 'h' + -w + 'z" fill="' + WCOL[g] + '"/>' +
      '<text y="' + -w * .48 + '" font-size="' + w * .36 + '" font-weight="700" fill="#fff" text-anchor="middle">' + t[0] + '</text><text y="' + -w * .13 + '" font-size="' + w * .28 + '" fill="#fff" text-anchor="middle">' + t[1] + '</text></g>';
  }
  function marbles(n) { // กองลูกแก้ว แถวละ 5 นับง่าย
    var s = ''; for (var i = 0; i < n; i++) s += '<circle cx="' + (-56 + i % 5 * 28) + '" cy="' + (-14 - Math.floor(i / 5) * 27) + '" r="12.5" fill="' + (i % 2 ? '#4C9BE8' : '#2F6FB5') + '"/><circle cx="' + (-60 + i % 5 * 28) + '" cy="' + (-18 - Math.floor(i / 5) * 27) + '" r="3.5" fill="#fff" opacity=".8"/>';
    return s;
  }
  // ตาชั่งสองแขน d > 0 = ข้างขวาหนักกว่า (ต่ำลง)
  function balance(L, R, d, names, tap, fs, d0) { // fs = ขนาดชื่อใต้จาน, d0 = เอียงอยู่เดิมเท่าไร (มี = คานค่อยๆ ขยับ)
    var a = rad(d), a0 = d0 === undefined ? a : rad(d0), cx = 300, cy = 74, r = 178;
    function rad(v) { return Math.max(-11, Math.min(11, v)) * Math.PI / 180; }
    function pan(side, html) {
      var x = cx + side * r * Math.cos(a), y = cy + side * r * Math.sin(a), py = y + 176;
      return '<g class="wg-pan' + (a0 !== a ? ' wg-mv' : '') + (tap ? ' tap" data-ch="' + (side < 0 ? 'L' : 'R') : '') + '"' + (a0 !== a ? ' style="--x:' + (side * r * (Math.cos(a0) - Math.cos(a))).toFixed(1) + 'px;--y:' + (side * r * (Math.sin(a0) - Math.sin(a))).toFixed(1) + 'px"' : '') + '>' + (tap ? '<rect x="' + (x - 105) + '" y="' + (y - 4) + '" width="210" height="232" fill="transparent"/>' : '') +
        '<path d="M' + x + ' ' + y + 'L' + (x - 92) + ' ' + py + 'M' + x + ' ' + y + 'L' + (x + 92) + ' ' + py + '" stroke="#98A2B3" stroke-width="3" fill="none"/>' +
        '<g transform="translate(' + x + ' ' + (py + 1) + ')">' + html + '</g><path d="M' + (x - 104) + ' ' + py + 'h208c-8 26-40 34-104 34s-96-8-104-34z" fill="#E9B949"/>' +
        '<text class="wg-t" x="' + x + '" y="' + (py + (fs ? 64 : 56)) + '" font-size="' + (fs || 23) + '" font-weight="700" text-anchor="middle">' + (names[side < 0 ? 0 : 1] || '') + '</text></g>';
    }
    return '<svg class="sg-svg" viewBox="0 0 600 352" role="img" aria-label="ตาชั่งสองแขน"><path d="M292 74h16l6 240h-28z" fill="#7C5CBF"/><path d="M215 336c6-22 40-26 85-26s79 4 85 26z" fill="#7C5CBF"/>' +
      '<g class="' + (a0 !== a ? 'wg-bm' : '') + '" style="transform-origin:300px 74px;transform:rotate(' + (a * 180 / Math.PI).toFixed(2) + 'deg);--a:' + (a0 * 180 / Math.PI).toFixed(2) + 'deg"><rect x="118" y="67" width="364" height="14" rx="7" fill="#5B3FA0"/></g><circle cx="300" cy="74" r="15" fill="#E9B949"/>' + pan(-1, L) + pan(1, R) + '</svg>';
  }
  // ตาชั่งสปริงหน้าปัด o = { max, step ช่องเล็ก, major ช่องที่มีเลข, unit, lab(น้ำหนัก) }
  var DIAL = {
    kg5: { max: 5000, step: 500, major: 1000, unit: 'กก.', lab: function (g) { return g / 1000; } },
    kg3: { max: 3000, step: 100, major: 1000, unit: 'กก.', lab: function (g) { return g / 1000; } },
    gram: { max: 1000, step: 50, major: 100, unit: 'กรัม', lab: function (g) { return g; } }
  };
  function dial(t, g, o, count, g0) { // t = ของบนตาชั่ง หรือภาพ svg, g0 = เข็มอยู่ที่ไหนก่อนหน้า (มี = เข็มค่อยๆ หมุนมา)
    var s = '', cx = 160, cy = 262, gm = o.max === 1000, R = gm ? 114 : 104;
    function pt(v, r) { var a = v / o.max * 2 * Math.PI; return [(cx + r * Math.sin(a)).toFixed(1), (cy - r * Math.cos(a)).toFixed(1)]; }
    for (var v = 0; v < o.max; v += o.step) {
      var big = v % o.major === 0, half = !big && v % (o.major / 2) === 0, a = pt(v, R - (gm ? 36 : 29)), b = pt(v, R - (big ? 47 : half ? 42 : 38) - (gm ? 7 : 0));
      s += '<path d="M' + a + 'L' + b + '" stroke="#1F2937" stroke-width="' + (big ? 4 : half ? 3 : 1.8) + '"/>';
      if (big) { var p = pt(v, R - (gm ? 17 : 15)); s += '<text x="' + p[0] + '" y="' + (+p[1] + (gm ? 5 : 8)) + '" font-size="' + (gm ? 14.5 : 25) + '" font-weight="700" fill="#1F2937" text-anchor="middle">' + o.lab(v) + '</text>'; }
    }
    if (count) for (var i = 1, w = Math.floor(g / o.major) * o.major; w + i * o.step <= g; i++) { // ใบ้: เขียนเลขนับช่องเล็กต่อจากเลขใหญ่
      var c = pt(w + i * o.step, R + 15); s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="10.5" fill="#FB8500"/><text x="' + c[0] + '" y="' + (+c[1] + 5) + '" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">' + i + '</text>';
    }
    var n = pt(0, R - (gm ? 40 : 35)), m = pt(o.max / 2, 18), mv = g0 !== undefined && g0 !== g;
    function deg(v) { return (v / o.max * 360).toFixed(1) + 'deg'; }
    return '<svg class="sg-svg wg-dial" viewBox="0 0 320 392" role="img" aria-label="ตาชั่งหน้าปัด">' + (typeof t === 'string' ? t : em(t, 160, 90, 80)) + '<path d="M50 104h220l-16 20H66z" fill="#98A2B3"/><rect x="146" y="122" width="28" height="30" fill="#667085"/>' +
      '<rect x="32" y="136" width="256" height="248" rx="30" fill="#E76F51"/><circle cx="160" cy="262" r="' + R + '" fill="#fff"/>' + s +
      '<text x="160" y="' + 298 + '" font-size="17" fill="#475467" text-anchor="middle">' + o.unit + '</text><path class="' + (mv ? 'wg-bm' : '') + '" style="transform-origin:160px 262px;transform:rotate(' + deg(g) + ');--a:' + deg(mv ? g0 : g) + '" d="M' + m + 'L' + n + '" stroke="#D92D20" stroke-width="5" stroke-linecap="round"/><circle cx="160" cy="262" r="9" fill="#D92D20"/></svg>';
  }
  function swing() { var at = 0; return function (g) { var o = at; at = g; return o; }; } // จำว่าเข็มอยู่ที่ไหน วาดซ้ำแล้วเข็มไม่หมุนใหม่
  function cap(t) { return '<p class="wg-cap">' + t + '</p>'; }
  function tilt(a, b) { return a === b ? 0 : (b > a ? 1 : -1) * Math.min(11, 4 + Math.abs(b - a) / 100 * 1.2); }

  /* ---------- ง่าย: ข้างไหนหนักกว่า ---------- */
  function heavier(want) { // want = heavy | light | any (อาจหนักเท่ากัน)
    var a, b, same = want === 'any' && Math.random() < .6;
    if (same) { a = b = one(FRUIT); } else do { a = one(RANK); b = one(RANK); } while (Math.abs(a.r - b.r) < 3);
    if (same) { var p = two(FRUIT); a = p[0]; b = p[1]; }
    var d = same ? 0 : a.r > b.r ? -9 : 9, light = want === 'light', ans = same ? 'E' : (d > 0) !== light ? 'R' : 'L';
    var big = d > 0 ? b : a, small = d > 0 ? a : b, res = same ? item(a) + ' หนักเท่ากับ ' + item(b) : item(big) + ' หนักกว่า ' + item(small);
    return { key: a.n + b.n + want, head: light ? 'ข้างไหนเบากว่า' : 'ข้างไหนหนักกว่า', sum: res, more: same ? 'ตาชั่งอยู่ระดับเดียวกัน แปลว่าหนักเท่ากัน' : 'ข้างที่หนักกว่าจะต่ำลง ข้างที่เบากว่าจะลอยขึ้น',
      view: function (s) { return balance(em(a, 0, -9), em(b, 0, -9), d, [a.n, b.n], !!s); },
      steps: [{ text: 'ดูตาชั่ง ข้างไหน<b>' + (light ? 'เบากว่า' : 'หนักกว่า') + '</b> กดที่ข้างนั้นได้เลย', choices: [{ v: 'L', h: item(a) }, { v: 'R', h: item(b) }, { v: 'E', h: '⚖️ หนักเท่ากัน' }], ans: ans,
        hint: same ? 'ดูจานสองข้าง อยู่สูงเท่ากันไหม' : 'ของใหญ่ไม่ได้แปลว่าหนักนะ ดูที่จาน <b>ข้างที่หนักกว่าจะต่ำลง</b>', why: same ? 'เพราะจานสองข้างอยู่ระดับเดียวกัน' : 'เพราะข้างที่หนักกว่าจะต่ำลง' }] };
  }
  function marble1() {
    var t = one(FRUIT), n = rnd(4, 10);
    return { key: 'm' + t.n + n, head: 'หนักเท่ากับลูกแก้วกี่ลูก', sum: item(t) + ' หนักเท่ากับลูกแก้ว ' + n + ' ลูก',
      view: function () { return balance(em(t, 0, -9), marbles(n), 0, [t.n, 'ลูกแก้ว']); },
      steps: [{ text: 'ตาชั่งสมดุลแล้ว ' + item(t) + ' หนักเท่ากับลูกแก้วกี่ลูก', fields: [{ u: 'ลูก', ans: n }], hint: 'นับทีละแถว แถวเต็มมี 5 ลูก', why: 'นับลูกแก้วในจานขวาได้ ' + n + ' ลูก' }] };
  }
  function marble2() {
    var p = two(FRUIT), a = p[0], b = p[1], x = rnd(3, 10), y; do { y = rnd(3, 10); } while (y === x);
    var A = x > y ? a : b, B = x > y ? b : a, hi = Math.max(x, y), lo = Math.min(x, y);
    return { key: 'c' + a.n + x + b.n + y, head: 'หนักกว่ากันเท่าไร', sum: item(A) + ' หนักกว่า ' + item(B) + ' อยู่ ' + (hi - lo) + ' ลูกแก้ว', more: hi + ' − ' + lo + ' = ' + (hi - lo),
      view: function () { return '<div class="wg-two">' + [[a, x], [b, y]].map(function (z) { return '<div>' + balance(em(z[0], 0, -9), marbles(z[1]), 0, [z[0].n, z[1] + ' ลูก'], false, 36) + '</div>'; }).join('') + '</div>'; },
      steps: [{ text: item(a) + ' หนักเท่าลูกแก้ว ' + x + ' ลูก ' + item(b) + ' หนักเท่าลูกแก้ว ' + y + ' ลูก อะไรหนักกว่า', choices: [{ v: 'a', h: item(a) }, { v: 'b', h: item(b) }], ans: x > y ? 'a' : 'b', ok: 'ใช่แล้ว ใช้ลูกแก้วมากกว่า แปลว่าหนักกว่า', hint: 'ใช้ลูกแก้วมากกว่า แปลว่าหนักกว่า', why: 'เพราะ ' + hi + ' มากกว่า ' + lo },
        { text: 'หนักกว่ากันกี่ลูกแก้ว ' + hi + ' − ' + lo + ' = ?', fields: [{ u: 'ลูก', ans: hi - lo }], hint: 'หนักกว่ากันเท่าไร ให้เอาตัวมากลบตัวน้อย นับเพิ่มจาก ' + lo + ' ไปถึง ' + hi, why: 'เพราะ ' + hi + ' − ' + lo + ' = ' + (hi - lo) }] };
  }
  function dialKg() {
    var t = one(HEAVY), k = rnd(1, 4), sw = swing();
    return { key: 'k' + t.n + k, head: 'อ่านตาชั่ง', sum: item(t) + ' หนัก ' + k + ' กก.', more: 'กก. อ่านว่า กิโลกรัม',
      view: function () { return dial(t, k * 1000, DIAL.kg5, false, sw(k * 1000)); },
      steps: [{ text: 'เข็มสีแดงชี้เลขอะไร ' + item(t) + ' หนักกี่กิโลกรัม', fields: [{ u: 'กก.', ans: k }], hint: 'ดูปลายเข็มสีแดงด้านที่ยาว ว่าตรงกับเลขไหน', why: 'เพราะเข็มชี้ที่เลข ' + k }] };
  }

  /* ---------- กลาง: กิโลกรัมกับขีด ---------- */
  function kFields(g) { return [{ u: 'กก.', ans: Math.floor(g / 1000) }, { u: 'ขีด', ans: g % 1000 / 100 }]; }
  function readStep(t, g) {
    var k = Math.floor(g / 1000), h = g % 1000 / 100;
    return { read: 1, text: item(t) + ' หนักกี่กิโลกรัม กี่ขีด', fields: kFields(g), ok: item(t) + ' หนัก ' + kk(g),
      hint: function (v) { return v[0] !== k ? 'เข็มเลยเลข ' + k + ' มาแล้ว แต่ยังไม่ถึงเลข ' + (k + 1) + ' แปลว่า ' + k + ' กก. กว่าๆ' : 'นับช่องเล็กต่อจากเลข ' + k + ' ตามเลขสีส้ม ช่องละ 1 ขีด'; },
      why: 'เข็มเลยเลข ' + k + ' มา ' + h + ' ช่องเล็ก' };
  }
  function rh() { return rnd(1, 2) * 1000 + rnd(1, 9) * 100; }
  function dialKh(more) {
    var t = one(HEAVY), g = rh(), k = Math.floor(g / 1000), h = g % 1000 / 100, sw = swing(), st2 = [readStep(t, g)];
    if (more) st2.push({ text: kk(g) + ' คิดเป็นกี่ขีด (1 กก. = 10 ขีด)', fields: [{ u: 'ขีด', ans: g / 100 }], hint: k + ' กก. เท่ากับ ' + k * 10 + ' ขีด แล้วบวกอีก ' + h + ' ขีด', why: 'เพราะ ' + k * 10 + ' + ' + h + ' = ' + g / 100 });
    return { key: 'd' + t.n + g, head: 'อ่านตาชั่ง', sum: item(t) + ' หนัก ' + kk(g), more: 'ช่องเล็ก 1 ช่อง = 1 ขีด • 10 ขีด = 1 กก.' + (more ? ' • เท่ากับ ' + g / 100 + ' ขีด' : ''),
      view: function (s, st) { return dial(t, g, DIAL.kg3, !!(s && s.read && st.hint), sw(g)); }, steps: st2 };
  }
  function toKeed() {
    var k = rnd(1, 4), h = rnd(1, 9), n = k * 10 + h, ks = [], i;
    for (i = 0; i < k; i++) ks.push(1000); for (i = 0; i < h; i++) ks.push(100);
    return { key: 't' + n, head: 'กิโลกรัมเป็นขีด', sum: k + ' กก. ' + h + ' ขีด = ' + n + ' ขีด', more: '1 กก. = 10 ขีด',
      view: function (s, st) { return shelf(ks) + cap(st.hint || !s ? k + ' กก. = ' + k * 10 + ' ขีด' : '1 กก. = 10 ขีด'); },
      steps: [{ text: k + ' กก. ' + h + ' ขีด รวมเป็นกี่ขีด', fields: [{ u: 'ขีด', ans: n }], hint: '1 กก. เท่ากับ 10 ขีด ดังนั้น ' + k + ' กก. เท่ากับ ' + k * 10 + ' ขีด แล้วบวกอีก ' + h, why: 'เพราะ ' + k * 10 + ' + ' + h + ' = ' + n }] };
  }
  function shelf(ks, gram) {
    var n = ks.length, w = 62, per = 7, rows = Math.ceil(n / per), s = '';
    ks.forEach(function (g, i) { var r = Math.floor(i / per), c = Math.min(per, n - r * per); s += iron(g, gram, 230 + (i % per - (c - 1) / 2) * w, 76 + r * 80); });
    for (var r = 0; r < rows; r++) s += '<rect x="6" y="' + (77 + r * 80) + '" width="448" height="6" rx="3" fill="#C9A36B"/>';
    return '<svg class="sg-svg wg-shelf" viewBox="0 0 460 ' + (rows * 80 + 10) + '" role="img" aria-label="ลูกตุ้ม">' + s + '</svg>';
  }

  function side(list, tap, gram) { // ลูกตุ้มเรียงบนจาน
    var wide = list.reduce(function (a, w) { return a + WSIZE[w] + 3; }, 0), k = Math.min(1, 176 / (wide || 1)), x = -wide * k / 2;
    return list.map(function (w, i) { var r = '<g ' + (tap ? 'class="tap" data-off="' + i + '"' : '') + ' transform="translate(' + (x + (WSIZE[w] + 3) * k / 2).toFixed(1) + ' 0) scale(' + k.toFixed(3) + ')">' + iron(w, gram, 0, 0) + '</g>'; x += (WSIZE[w] + 3) * k; return r; }).join('');
  }
  function tray(set, put, gram) {
    return '<div class="wg-tray"><span>กดเพื่อวาง</span>' + set.map(function (w) {
      return '<button class="wg-w" data-put="' + w + '" aria-label="วางลูกตุ้ม ' + wname(w, gram) + '"><svg viewBox="-32 -68 64 70" width="58" height="62">' + iron(w, gram, 0, 0) + '</svg></button>';
    }).join('') + '<button class="btn alt small" data-clear' + (put.length ? '' : ' disabled') + '>เอาออกหมด</button></div>';
  }
  function bindTray(app, api, put) {
    app.querySelectorAll('[data-put]').forEach(function (b) { b.onclick = function () { if (put.length < 12) { put.push(+b.getAttribute('data-put')); put.sort(function (x, y) { return y - x; }); } api.draw(); }; });
    app.querySelectorAll('[data-off]').forEach(function (b) { b.onclick = function () { put.splice(+b.getAttribute('data-off'), 1); api.draw(); }; });
    var c = app.querySelector('[data-clear]'); if (c) c.onclick = function () { put.length = 0; api.draw(); };
  }
  function add(l) { return l.reduce(function (a, b) { return a + b; }, 0); }
  function coins(x, set) { var o = []; set.forEach(function (w) { while (x >= w) { o.push(w); x -= w; } }); return o; } // ใช้ลูกตุ้มน้อยลูกที่สุด

  /* วางลูกตุ้มบนตาชั่งหน้าปัด เข็มหมุนตาม จนชี้น้ำหนักที่สั่ง */
  function fill(kind) {
    var o = DIAL[kind], gram = kind === 'gram', set = kind === 'kg5' ? [1000] : gram ? [500, 100, 50] : [1000, 500, 100], put = [], sw = swing(), g;
    do { g = kind === 'kg5' ? rnd(2, 4) * 1000 : gram ? rnd(5, 18) * 50 : rnd(6, 27) * 100; } while (kind !== 'kg5' && coins(g, set).length < 3 || coins(g, set).length > 7);
    function txt(x) { return gram ? fmt(x) + ' กรัม' : kk(x); }
    return { key: 'f' + g, head: 'ทำให้เข็มชี้ ' + txt(g), sum: 'เข็มชี้ที่ ' + txt(g), more: coins(g, set).map(function (w) { return wname(w, gram); }).join(' + ') + ' = ' + txt(g), g: g,
      steps: [{ put: 1, text: 'วางลูกตุ้มให้เข็มชี้ที่ <b>' + txt(g) + '</b> ดูเข็มหมุนตามที่วาง', btn: '✔ ตรงแล้ว', ok: 'ตรงพอดี เข็มชี้ที่ ' + txt(g),
        check: function () { var x = add(put); return x === g || (!x ? 'กดลูกตุ้มข้างล่างเพื่อวางบนตาชั่ง' : x < g ? 'เข็มยัง<b>ไปไม่ถึง</b> ' + txt(g) + ' วางเพิ่มอีก' : 'เข็ม<b>เลย</b> ' + txt(g) + ' ไปแล้ว กดลูกตุ้มบนตาชั่งเพื่อเอาออก'); },
        solve: function () { put.length = 0; coins(g, set).forEach(function (w) { put.push(w); }); }, why: 'วาง ' + coins(g, set).map(function (w) { return wname(w, gram); }).join(' + '),
        bind: function (app, api) { bindTray(app, api, put); } }],
      view: function (s) {
        var x = Math.min(add(put), o.max * .985), on = !!(s && s.put); // วางเกินที่ชั่งได้ เข็มหยุดก่อนครบรอบ
        return dial('<g transform="translate(160 103)">' + side(put, on, gram) + '</g>', x, o, false, sw(x)) + (add(put) >= o.max ? cap('หนักเกินที่ตาชั่งนี้ชั่งได้แล้ว') : '') + (on ? tray(set, put, gram) : '');
      } };
  }

  /* วางลูกตุ้มให้ตาชั่งสมดุล แล้วบอกน้ำหนัก */
  function weights(gram) {
    var t = one(gram ? LIGHT : HEAVY), set = gram ? [500, 100, 50] : [1000, 500, 100], unit = gram ? 50 : 100, g;
    do { g = gram ? rnd(3, 18) * 50 : rnd(11, 28) * 100; } while (g % set[1] === 0 || best(g).length > 7);
    function best(x) { return coins(x, set); }
    var put = [], was;
    function sum() { return add(put); }
    function txt(x) { return gram ? fmt(x) + ' กรัม' : kk(x); }
    var steps = [{ put: 1, text: 'วางลูกตุ้มที่จานขวา ให้สองข้าง<b>หนักเท่ากัน</b> แล้วกดสมดุลแล้ว', btn: '⚖️ สมดุลแล้ว', ok: 'สมดุลพอดี สองข้างหนักเท่ากัน',
      check: function () { var x = sum(); return x === g || (!x ? 'กดลูกตุ้มข้างล่าง เพื่อวางที่จานขวา' : x < g ? 'จานขวายัง<b>ลอยอยู่ แปลว่าเบาไป</b> ใส่ลูกตุ้มเพิ่ม' : 'จานขวา<b>ต่ำลง แปลว่าหนักไป</b> กดลูกตุ้มในจานเพื่อเอาออก'); },
      solve: function () { put.length = 0; best(g).forEach(function (w) { put.push(w); }); }, why: 'วาง ' + best(g).map(function (w) { return wname(w, gram); }).join(' + ') + ' แล้วจะสมดุล',
      bind: function (app, api) { bindTray(app, api, put); } },
      { text: 'รวมลูกตุ้มทั้งหมด ' + item(t) + ' หนักเท่าไร', fields: gram ? [{ u: 'กรัม', ans: g }] : kFields(g),
        hint: function () { return 'บวกทีละลูก ' + put.map(function (w) { return wname(w, gram); }).join(' + ') + (!gram && put.indexOf(1000) < 0 ? ' และ 10 ขีด เท่ากับ 1 กก.' : ''); }, why: 'รวมลูกตุ้มได้ ' + txt(g) }];
    return { key: 'w' + t.n + g, head: 'ชั่งด้วยลูกตุ้ม', sum: item(t) + ' หนัก ' + txt(g), more: gram ? '2 ลูก ลูกละ 50 กรัม = 100 กรัม = 1 ขีด' : '10 ขีด = 1 กก.', steps: steps, g: g, set: set, unit: unit,
      view: function (s) {
        var on = !!(s && s.put), d = tilt(g, sum()), d0 = was === undefined ? d : was; was = d;
        return balance(em(t, 0, -9), side(put, on, gram), d, [t.n, on ? '' : 'ลูกตุ้ม'], false, 0, d0) + (on ? tray(set, put, gram) : '');
      } };
  }

  // เทียบสองตาชั่ง: อ่าน a อ่าน b อะไรหนักกว่า กี่ขีด/กก.
  function compare(borrow) {
    var p = two(HEAVY), a = p[0], b = p[1], x, y, hi, lo;
    do { x = rh(); y = rh(); hi = Math.max(x, y); lo = Math.min(x, y); } while (hi === lo || (borrow ? hi % 1000 >= lo % 1000 || hi - lo > 1500 : hi % 1000 < lo % 1000));
    var A = x > y ? a : b, B = x > y ? b : a, df = hi - lo, two2 = df >= 1000 && df % 1000;
    var fs = df >= 1000 && df % 1000 === 0 ? [{ u: 'กก.', ans: df / 1000 }] : two2 ? kFields(df) : [{ u: 'ขีด', ans: df / 100 }];
    return { key: 'v' + a.n + x + b.n + y, head: 'หนักกว่ากันเท่าไร', sum: item(A) + ' หนักกว่า ' + item(B) + ' ' + kk(df), more: kk(hi) + ' − ' + kk(lo) + ' = ' + kk(df),
      view: function (s, st) {
        return '<div class="wg-two">' + [[a, x, 0], [b, y, 1]].map(function (z) { return '<div class="' + (s && s.read && st.si !== z[2] ? 'wg-dim' : '') + '">' + dial(z[0], z[1], DIAL.kg3, !!(s && s.read && st.hint && st.wrong && st.si === z[2])) + (st.si > z[2] ? cap(kk(z[1])) : cap('? กก. ? ขีด')) + '</div>'; }).join('') + '</div>';
      },
      steps: [readStep(a, x), readStep(b, y),
        { text: item(a) + ' หนัก ' + kk(x) + ' ' + item(b) + ' หนัก ' + kk(y) + ' อะไรหนักกว่า', choices: [{ v: 'a', h: item(a) }, { v: 'b', h: item(b) }], ans: x > y ? 'a' : 'b', ok: 'ใช่แล้ว ' + item(A) + ' หนักกว่า', hint: 'ดูกิโลกรัมก่อน ถ้าเท่ากันค่อยดูขีด', why: 'เพราะ ' + kk(hi) + ' มากกว่า ' + kk(lo) },
        { text: 'หนักกว่ากันเท่าไร ' + kk(hi) + ' − ' + kk(lo) + ' = ?', fields: fs, hint: borrow ? 'ขีดไม่พอลบ แลก 1 กก. เป็น 10 ขีดก่อน ' + kk(hi) + ' เท่ากับ ' + hi / 100 + ' ขีด แล้วลบ ' + lo / 100 + ' ขีด' : 'ลบขีดกับขีด แล้วลบกิโลกรัมกับกิโลกรัม', why: 'เพราะ ' + hi / 100 + ' ขีด − ' + lo / 100 + ' ขีด = ' + df / 100 + ' ขีด' }] };
  }

  /* ---------- ยาก: กรัม ---------- */
  function dialGram() {
    var t = one(LIGHT), g; do { g = rnd(3, 19) * 50; } while (g === 500);
    var w = Math.floor(g / 100) * 100, sw = swing();
    return { key: 'g' + t.n + g, head: 'อ่านตาชั่งเป็นกรัม', sum: item(t) + ' หนัก ' + g + ' กรัม', more: '100 กรัม = 1 ขีด • 1,000 กรัม = 1 กก.',
      view: function () { return dial(t, g, DIAL.gram, false, sw(g)); },
      steps: [{ text: item(t) + ' หนักกี่กรัม เลขที่ห่างกัน 1 ช่องใหญ่คือ 100 กรัม', fields: [{ u: 'กรัม', ans: g }], hint: g % 100 ? 'เข็มอยู่กึ่งกลางระหว่าง ' + w + ' กับ ' + (w + 100) + ' ครึ่งช่องคือ 50 กรัม' : 'ดูปลายเข็มสีแดงด้านที่ยาว ว่าตรงกับเลขไหน', why: g % 100 ? 'เพราะ ' + w + ' + 50 = ' + g : 'เพราะเข็มชี้ที่ ' + g }] };
  }
  function keedGram() {
    var n = rnd(2, 9), back = Math.random() < .5, ks = []; for (var i = 0; i < n; i++) ks.push(100);
    return { key: 'x' + n + back, head: back ? 'กรัมเป็นขีด' : 'ขีดเป็นกรัม', sum: back ? n * 100 + ' กรัม = ' + n + ' ขีด' : n + ' ขีด = ' + n * 100 + ' กรัม', more: '1 ขีด = 100 กรัม',
      view: function () { return shelf(ks, back) + cap('1 ขีด = 100 กรัม'); },
      steps: [{ text: back ? n * 100 + ' กรัม เท่ากับกี่ขีด' : n + ' ขีด เท่ากับกี่กรัม', fields: [back ? { u: 'ขีด', ans: n } : { u: 'กรัม', ans: n * 100 }], hint: '1 ขีด เท่ากับ 100 กรัม ' + (back ? 'นับว่ามี 100 อยู่กี่กลุ่ม' : 'นับทีละ 100 ไป ' + n + ' ครั้ง'), why: 'เพราะ 1 ขีด เท่ากับ 100 กรัม' }] };
  }
  function gramKg() {
    var k = rnd(1, 3), h = rnd(1, 9), g = k * 1000 + h * 100;
    return { key: 'y' + g, head: 'กรัมเป็นกิโลกรัมและขีด', sum: fmt(g) + ' กรัม = ' + kk(g), more: '1,000 กรัม = 1 กก. • 100 กรัม = 1 ขีด',
      view: function (s, st) { return '<div class="wg-eq"><b>' + fmt(g) + ' กรัม</b>' + (st.hint || !s ? '<span>' + fmt(k * 1000) + ' กรัม → ' + k + ' กก.</span><span>' + h * 100 + ' กรัม → ' + (s ? '?' : h) + ' ขีด</span>' : '<span>1,000 กรัม = 1 กก.</span><span>100 กรัม = 1 ขีด</span>') + '</div>'; },
      steps: [{ text: fmt(g) + ' กรัม เท่ากับกี่กิโลกรัม กี่ขีด', fields: kFields(g), hint: 'แยกเป็น ' + fmt(k * 1000) + ' กรัม กับ ' + h * 100 + ' กรัม แล้วเปลี่ยนทีละส่วน', why: 'เพราะ ' + fmt(k * 1000) + ' กรัม คือ ' + k + ' กก. และ ' + h * 100 + ' กรัม คือ ' + h + ' ขีด' }] };
  }

  function by(list) { return function (i) { return list[i % list.length](); }; }
  window.Games = window.Games || {};
  window.Games.weigh = window.StepGame({
    icon: '⚖️', title: 'ชั่งน้ำหนัก', log: 'ชั่งน้ำหนัก',
    intro: 'รอบละ 5 ข้อ • ดูว่า <b>ข้างไหนหนักกว่า</b> • อ่านตาชั่งเป็น <b>กิโลกรัม ขีด กรัม</b> • หนักกว่ากันเท่าไร',
    note: '1 กิโลกรัม = 10 ขีด = 1,000 กรัม • 1 ขีด = 100 กรัม',
    modes: [{ id: 'm', levels: {
      easy: { name: 'ง่าย', icon: '🐣', desc: 'หนักกว่า เบากว่า และกิโลกรัม', make: by([function () { return heavier('heavy'); }, function () { return Math.random() < .5 ? marble1() : marble2(); }, function () { return heavier(Math.random() < .5 ? 'light' : 'any'); }, dialKg, function () { return fill('kg5'); }]) },
      mid: { name: 'กลาง', icon: '🐥', desc: 'กิโลกรัมกับขีด', make: by([function () { return dialKh(Math.random() < .5); }, function () { return fill('kg3'); }, toKeed, function () { return weights(false); }, function () { return compare(false); }]) },
      hard: { name: 'ยาก', icon: '🦊', desc: 'กรัม ขีด กิโลกรัม', make: by([dialGram, function () { return fill('gram'); }, function () { return Math.random() < .5 ? keedGram() : gramKg(); }, function () { return weights(true); }, function () { return compare(true); }]) }
    } }]
  });
})();
