/* เกมหาคำตอบจากสมการ: ไม่มี x เช่น 2 × 4 + 3 = ? คิดทีละขั้น แตะเครื่องหมายที่ต้องทำก่อน → วงเล็บขึ้น → พิมพ์คำตอบ → บรรทัดสั้นลง
   ลำดับ: วงเล็บ (วงในสุดก่อน) → × ÷ → + − ระดับเดียวกันทำจากซ้ายไปขวา · ไม่จับเวลา ไม่มี Score Board · ดาว = ถูกตั้งแต่ครั้งแรก
   ปิดผู้ช่วย = พิมพ์คำตอบสุดท้ายเลย ผิดครั้งที่สองผู้ช่วยพาทำข้อนั้นทีละขั้น
   ค่าของเกมมาจาก data/games/solve.json ดู docs/content-spec.md หัวข้อ 3.1
   โจทย์ e = { n: ตัวเลข, o: เครื่องหมาย, b: วงเล็บ [ตัวแรก, ตัวสุดท้าย] ซ้อนกันได้ } */
(function () {
  'use strict';
  var LV = [['easy', 'ง่าย'], ['mid', 'กลาง'], ['hard', 'ยาก']], NAME = { '+': 'บวก', '−': 'ลบ', '×': 'คูณ', '÷': 'หาร' }, ALL = ['+', '−', '×', '÷'];
  var env = null, C = null, S = null, KEEP = { help: true, br: false, lv: 1, signs: ['+', '×'] }; // KEEP = ที่เลือกไว้ล่าสุด
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rep(t, n) { return new Array(n + 1).join(t); }
  function P(o) { return o === '×' || o === '÷' ? 2 : 1; }
  function calc(a, o, b) { return o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b; }

  /* ---------- โจทย์ ---------- */
  function fits(a, o, b, c) { // ผลของขั้นนี้อยู่ในช่วงของชั้น หารลงตัว ไม่ติดลบ
    if (o === '+') return a + b <= c.sum;
    if (o === '−') return a > b;
    if (o === '×') return Math.min(a, b) > 1 && Math.min(a, b) <= c.small && Math.max(a, b) <= c.big;
    return b > 1 && b <= c.small && a % b === 0 && a / b > 1 && a / b <= c.quot;
  }
  function free(e, i) { // ทำเครื่องหมายนี้ก่อนแล้วคำตอบไม่เปลี่ยน
    if (e.b.some(function (b) { return (b[0] <= i && i <= b[1]) !== (b[0] <= i + 1 && i + 1 <= b[1]); })) return false;
    var L = e.b.some(function (b) { return b[0] === i; }) ? null : e.o[i - 1], R = e.b.some(function (b) { return b[1] === i + 1; }) ? null : e.o[i + 1];
    return (!L || P(L) < P(e.o[i])) && (!R || P(R) <= P(e.o[i]));
  }
  function first(e) { // เครื่องหมายที่ต้องทำก่อน
    var w = e.b.slice().sort(function (a, b) { return a[1] - a[0] - b[1] + b[0]; })[0] || [0, e.o.length], k = w[0];
    for (var i = w[0]; i < w[1]; i++) if (P(e.o[i]) > P(e.o[k])) k = i;
    return k;
  }
  function shrink(e, i) { // ทำเครื่องหมายที่ i แล้วบรรทัดสั้นลง
    var n = e.n.slice(), o = e.o.slice();
    function down(x) { return x > i ? x - 1 : x; }
    n.splice(i, 2, calc(n[i], o[i], n[i + 1])); o.splice(i, 1);
    return { n: n, o: o, b: e.b.map(function (b) { return [down(b[0]), down(b[1])]; }).filter(function (b) { return b[0] < b[1]; }) };
  }
  function picks(c, signs) { return signs.filter(function (s) { return c.ops.indexOf(s) >= 0; }); }
  function count(c, lv, signs) { var k = c.levels[LV[lv][0]].signs; return picks(c, signs).join('') === '÷' ? Math.min(2, k) : k; } // ÷ อย่างเดียว เลขใหญ่เกิน หยุดที่ 2
  function make(c, lv, signs, seen, br) {
    var pick = picks(c, signs), k = count(c, lv, signs), t, i, o, n, at, l, q, e, ok;
    for (t = 0; t < 80000; t++) {
      o = mix(pick).slice(0, k); while (o.length < k) o.push(pick[rnd(0, pick.length - 1)]); o = mix(o);
      n = []; for (i = 0; i <= k; i++) n.push(Math.random() < .5 ? rnd(2, 9) : rnd(1, c.leaf));
      at = rnd(0, k - 1); q = { n: n, o: o, b: br && k > 1 ? [[at, at + 1]] : [] };
      if (br && k > 2 && t % 2) { l = at === 2 || at === 1 && Math.random() < .5 ? at - 1 : at; q.b.push([l, l + 2]); } // วงเล็บซ้อนวงเล็บ
      if (q.b.length && first(q) === first({ n: n, o: o, b: [] })) continue; // วงเล็บต้องมีผลกับลำดับ
      for (e = q, ok = true; ok && e.o.length;) {
        i = first(e);
        ok = fits(e.n[i], e.o[i], e.n[i + 1], c) && only(e, i); // ขั้นแรกที่ถูกมีอันเดียว
        if (ok) e = shrink(e, i);
      }
      if (ok && !(seen && seen.indexOf(txt(q)) >= 0)) return q;
    }
    if (seen) return make(c, lv, signs, null, br);
    throw new Error('data/games/solve.json: สุ่มโจทย์ไม่ได้ ' + LV[lv][0] + ' ' + pick.join(''));
  }
  function only(e, i) { return e.o.every(function (_, j) { return free(e, j) === (j === i); }); }
  function edge(e, i, m) { // วงเล็บที่เปิดและปิดตรงเลขตัวที่ i
    var b = e.b.filter(function (x) { return !(x[0] === m && x[1] === m + 1); });
    return [b.filter(function (x) { return x[0] === i; }).length, b.filter(function (x) { return x[1] === i; }).length];
  }
  function txt(e, mark) { // ทั้งบรรทัดเป็นข้อความ mark = เครื่องหมายที่กำลังทำ
    var own = mark != null && e.o.length > 1;
    return e.n.map(function (n, i) {
      var w = edge(e, i, own ? mark : -9);
      return rep('(', w[0]) + (own && mark === i ? '<u>(' : '') + n + (own && mark + 1 === i ? ')</u>' : '') + rep(')', w[1]) + (i < e.o.length ? ' ' + e.o[i] + ' ' : '');
    }).join('');
  }

  /* ---------- คำใบ้ ---------- */
  function help(a, o, b) {
    if (o === '×') {
      if (a <= 12 && b <= 12) return b === 2 ? a + ' × 2 คือ ' + a + ' + ' + a : a + ' × ' + (b - 1) + ' ได้ ' + a * (b - 1) + ' แล้วเพิ่มอีก ' + a;
      var x = Math.max(a, b), y = Math.min(a, b);
      return x % 10 ? 'แยกคิด ' + (x - x % 10) + ' × ' + y + ' กับ ' + x % 10 + ' × ' + y + ' แล้วบวกกัน' : 'คิด ' + x / 10 + ' × ' + y + ' ก่อน แล้วเติม 0 ข้างหลัง';
    }
    if (o === '÷') return b + ' คูณอะไร ได้ ' + a;
    if (o === '+') return Math.min(a, b) <= 9 ? 'เริ่มที่ ' + Math.max(a, b) + ' แล้วนับต่ออีก ' + Math.min(a, b) : 'บวกหลักหน่วยก่อน ' + a % 10 + ' + ' + b % 10 + ' แล้วค่อยบวกหลักสิบ';
    return b <= 9 ? 'เริ่มที่ ' + a + ' แล้วนับถอยหลัง ' + b : b + ' ต้องเพิ่มอีกเท่าไร ถึงจะได้ ' + a;
  }
  function proof(a, o, b) {
    var r = calc(a, o, b);
    return o === '÷' ? 'เพราะ ' + b + ' × ' + r + ' = ' + a : o === '−' ? 'เพราะ ' + r + ' + ' + b + ' = ' + a : o === '×' && a <= 12 && b <= 12 && b > 2 ? 'เพราะ ' + a * (b - 1) + ' + ' + a + ' = ' + r : 'ลองคิดตามอีกครั้งนะ';
  }
  function reason(i) { // ทำไมเครื่องหมายที่ i ยังไม่ใช่อันแรก
    var a = S.e.o[first(S.e)], b = S.e.o[i];
    return S.e.b.length > 1 ? 'วงเล็บในสุดต้องทำก่อนเสมอ' : S.e.b.length ? 'ในวงเล็บต้องทำก่อนเสมอ' : P(a) > P(b) ? NAME[a] + 'ต้องทำก่อน' + NAME[b] : a === b ? 'เครื่องหมายเหมือนกัน ทำจากซ้ายไปขวา' : NAME[a] + 'กับ' + NAME[b] + 'ทำจากซ้ายไปขวา';
  }

  /* ---------- เล่น ---------- */
  function begin() { S.scr = 'play'; S.i = 0; S.stars = []; S.seen = []; S.miss = []; next(); }
  function next() { S.q = S.e = make(C, S.lv, S.signs, S.seen, S.br); S.seen.push(txt(S.q)); S.log = []; S.slip = S.aid = S.wrong = false; S.fresh = -1; step(''); }
  function step(good) { // บรรทัดใหม่: แตะเครื่องหมาย หรือพิมพ์เลยเมื่อเหลืออันเดียว
    S.num = ''; S.bad = 0; S.no = -1; S.mood = good ? 'yes' : 'idle'; S.at = -1;
    S.full = !S.help && !S.aid && S.e.o.length > 1; // ปิดผู้ช่วย: พิมพ์คำตอบสุดท้าย
    if (S.full) { S.ph = 'type'; S.msg = 'คิดในใจ แล้วพิมพ์คำตอบได้เลย'; }
    else if (S.e.o.length > 1) { S.ph = 'pick'; S.msg = good + 'แตะเครื่องหมายที่ต้องทำก่อน'; }
    else { S.ph = 'type'; S.at = 0; S.msg = (good ? good + 'ทีนี้ ' : '') + txt(S.e) + ' ได้เท่าไร'; }
  }
  function part() { return [S.e.n[S.at], S.e.o[S.at], S.e.n[S.at + 1]]; }
  function tap(i) {
    if (S.ph !== 'pick') return;
    var f = first(S.e), why = reason(i);
    if (i === f) { S.ph = 'type'; S.at = i; S.bad = 0; S.no = -1; S.mood = 'yes'; S.msg = 'ใช่เลย ทำ ' + part().join(' ') + ' ก่อน ได้เท่าไร'; return; }
    S.slip = true; S.no = i; S.mood = 'hint';
    if (++S.bad < C.tries) { S.msg = 'ยังก่อนนะ ' + why + ' ลองได้อีก ' + (C.tries - S.bad) + ' ครั้ง'; return; }
    S.ph = 'type'; S.at = f; S.bad = 0; S.no = -1; S.msg = why + ' จึงทำ ' + part().join(' ') + ' ก่อน ได้เท่าไร';
  }
  function key(d) {
    if (S.ph !== 'type') return;
    if (S.wrong) { S.num = ''; S.wrong = false; } // ตอบผิดแล้ว พิมพ์ใหม่ทับได้เลย
    S.num = d === 'x' ? S.num.slice(0, -1) : ((S.num === '0' ? '' : S.num) + d).slice(0, 4);
  }
  function check() {
    if (S.ph === 'show') return pass(''); // ดูเฉลยแล้วไปต่อ
    if (S.ph === 'done') { if (++S.i === C.round) S.scr = 'end'; else next(); return; }
    if (S.ph !== 'type' || !S.num) return;
    if (S.full) return whole();
    var p = part(), a = p[0], o = p[1], b = p[2], r = calc(a, o, b);
    if (Number(S.num) === r) return pass('ถูกแล้ว ' + a + ' ' + o + ' ' + b + ' = ' + r + ' ');
    S.slip = S.wrong = true; S.mood = 'hint';
    if (++S.bad < 2) { S.msg = 'ยังไม่ใช่ ลองคิดแบบนี้ ' + help(a, o, b); return; }
    S.ph = 'show'; S.wrong = false; S.num = String(r); S.msg = 'คำตอบคือ ' + r + ' ' + proof(a, o, b);
  }
  function whole() { // ปิดผู้ช่วย: ตรวจคำตอบสุดท้าย
    var steps = [], e = S.e, i;
    while (e.o.length) { i = first(e); steps.push(txt(e, i)); e = shrink(e, i); }
    if (Number(S.num) === e.n[0]) { S.log = steps; S.e = e; S.full = S.wrong = false; return finish(); }
    S.slip = S.wrong = true; S.mood = 'hint';
    if (++S.bad < 2) { S.msg = 'ยังไม่ใช่ ' + reason(first(S.e) ? 0 : 1) + ' ลองคิดใหม่'; return; }
    S.aid = true; S.wrong = false; step(''); S.mood = 'hint'; S.msg = 'ผู้ช่วยมาแล้ว มาทำทีละขั้นกัน แตะเครื่องหมายที่ต้องทำก่อน';
  }
  function pass(good) { S.log.push(txt(S.e, S.at)); S.fresh = S.at; S.wrong = false; S.e = shrink(S.e, S.at); if (S.e.o.length) step(good); else finish(); }
  function finish() {
    S.ph = 'done'; S.stars.push(!S.slip); S.mood = 'yes';
    if (S.slip) S.miss.push(txt(S.q) + ' = ' + S.e.n[0]);
    S.msg = S.slip ? 'ทำครบทุกขั้นแล้ว ข้อหน้าลองให้ถูกตั้งแต่ครั้งแรกนะ' : 'เก่งมาก ถูกตั้งแต่ครั้งแรก ได้ 1 ดาว';
  }

  /* ---------- ภาพ ---------- */
  function face(m) { // น้องเท่ากับ: idle ปกติ yes ดีใจ hint กำลังคิด
    var h = m === 'hint', y = m === 'yes', ink = '#3b2320';
    function eye(x) { return y ? '<path d="M' + (x - 5) + ' 38q5-8 10 0" fill="none" stroke="' + ink + '" stroke-width="4"/>' : '<circle cx="' + x + '" cy="36" r="7" fill="#fff"/><circle cx="' + (x + (h ? 2 : 0)) + '" cy="' + (h ? 33 : 37) + '" r="3.6" fill="' + ink + '"/>'; }
    return '<svg class="sv-f" viewBox="0 10 100 86" aria-hidden="true"><path class="sv-lm" d="' + (y ? 'M14 70L4 54M86 70L96 54' : 'M14 70L5 80M86 70' + (h ? 'L95 52' : 'L95 80')) + 'M36 82v10h-6M64 82v10h6" fill="none" stroke-width="5"/><path d="M38 54v8M62 54v8" fill="none" stroke="#7b5cfa" stroke-width="6"/>' +
      '<rect x="10" y="20" width="80" height="35" rx="17.5" fill="#ffb03a"/><rect x="10" y="61" width="80" height="22" rx="11" fill="#ff8a4c"/><path d="M22 28q4-3 10-3" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4"/>' + eye(37) + eye(63) +
      '<circle cx="25" cy="45" r="4" fill="#ff7b7b"/><circle cx="75" cy="45" r="4" fill="#ff7b7b"/>' + (y ? '<path d="M42 43q8 11 16 0z" fill="#7a1f1f"/>' : h ? '<circle cx="50" cy="46" r="3" fill="#7a1f1f"/>' : '<path d="M44 44q6 5 12 0" fill="none" stroke="' + ink + '" stroke-width="3"/>') + '</svg>';
  }
  function line() { // บรรทัดโจทย์ที่กำลังทำ
    var e = S.e, many = e.o.length > 1, tapping = S.ph === 'pick', mine = many && !tapping && !S.full;
    var box = '<span class="sv-box' + (S.ph === 'show' ? ' sv-ok' : S.wrong ? ' sv-no' : '') + '">' + (S.num || '?') + '</span>';
    function B(t) { return '<i class="sv-br">' + t + '</i>'; }
    function sign(i) {
      var o = e.o[i], k = 'sv-s sv-k' + P(o);
      return tapping ? '<button type="button" class="' + k + (S.no === i ? ' sv-no' : '') + '" data-sv="t' + i + '" aria-label="' + NAME[o] + '">' + o + '</button>' : '<i class="' + k + '">' + o + '</i>';
    }
    return '<div class="sv-ln' + (many && !S.full ? ' sv-drop' : '') + '">' + e.n.map(function (n, i) {
      var a = mine && S.at === i, z = mine && S.at + 1 === i, w = edge(e, i, mine ? S.at : -9);
      return rep(B('('), w[0]) + (a ? '<span class="sv-grp">' + B('(') : '') + '<b' + (S.fresh === i && S.ph !== 'show' && !S.num && !S.bad ? ' class="sv-new"' : '') + '>' + n + '</b>' + (z ? B(')') + box + '</span>' : '') + rep(B(')'), w[1]) + (i < e.o.length ? sign(i) : '');
    }).join('') + '<span>=</span>' + (many && !S.full ? '<span class="u-mut">?</span>' : box) + '</div>';
  }

  /* ---------- หน้าจอ ---------- */
  function sw(cls, body) { return '<button type="button" class="' + cls + '" role="switch" data-sv="aid" aria-checked="' + S.help + '">' + body + '<i></i></button>'; }
  function samples() { // ตัวอย่างใต้ชื่อระดับ เลือกอันสั้นให้พอดีปุ่ม
    S.ex = LV.map(function (_, i) {
      var l = [], d; while (l.length < 16) l.push(make(C, i, S.signs, null, S.br));
      d = l.filter(function (q) { return q.b.length > 1; });
      return (d.length ? d : l).map(function (q) { return i > 1 ? txt(q).replace(/ /g, '') : txt(q); }).sort(function (a, b) { return a.length - b.length; })[0];
    });
  }
  function start() {
    var pick = picks(C, S.signs);
    return '<div class="u-pg u-narrow sv sv-start"><header><img src="assets/games/solve.svg" alt="" width="320" height="200"><div><h1>หาคำตอบจากสมการ</h1><p class="u-mut">คิดทีละขั้น รอบละ ' + C.round + ' ข้อ ไม่จับเวลา</p></div></header>' +
      '<div class="sv-fld" role="group" aria-label="เลือกเครื่องหมาย"><span>เลือกเครื่องหมาย <small>แตะได้หลายอัน</small></span><div class="sv-five">' + ALL.map(function (s) {
        var no = C.ops.indexOf(s) < 0;
        return '<button type="button" class="sv-sg sv-k' + P(s) + '" data-sv="g' + s + '" aria-pressed="' + (pick.indexOf(s) >= 0) + '" aria-label="' + NAME[s] + '"' + (no ? ' disabled' : '') + '>' + s + '<small>' + (no ? 'เริ่ม ป.2' : NAME[s]) + '</small></button>';
      }).join('') + '<button type="button" class="sv-sg sv-k3" data-sv="br" aria-pressed="' + S.br + '" aria-label="ใส่วงเล็บ"><span>( )</span><small>วงเล็บ</small></button></div></div>' +
      '<div class="sv-fld" role="group" aria-label="เลือกระดับ"><span>เลือก Level</span><div class="sv-three">' + LV.map(function (l, i) {
        return '<button type="button" class="sv-lv" data-sv="l' + i + '" aria-pressed="' + (S.lv === i) + '">' + l[1] + '<small>' + count(C, i, S.signs) + ' เครื่องหมาย</small><span' + (S.ex[i].length > 11 ? ' class="sv-long"' : '') + '>' + S.ex[i] + '</span></button>';
      }).join('') + '</div></div>' +
      sw('sv-sw', face(S.help ? 'yes' : 'idle') + '<span>ผู้ช่วย<small>ช่วยทำทีละขั้นตอน</small></span>') +
      window.GameSay.foot('<button type="button" class="u-btn u-p u-wide sv-go" data-sv="go">เริ่มเล่น</button>') + '</div>';
  }
  function play() {
    var done = S.ph === 'done', off = S.ph !== 'type' ? ' disabled' : '';
    return '<div class="sv sv-play' + (done ? ' sv-fin' : '') + '"><div class="sv-hud"><span class="u-pl">ข้อ <b>' + (S.i + 1) + '/' + C.round + '</b></span><span class="u-pl"><i>★</i> <b>' + S.stars.filter(Boolean).length + '</b></span>' + sw('u-btn sv-aid', 'ผู้ช่วย') + '<button type="button" class="u-btn" data-sv="set" aria-label="เลือก Level">Level</button></div>' +
      '<div class="sv-rule"><div><span class="sv-k3">( )</span>›<span class="sv-k2">× ÷</span>›<span class="sv-k1">+ −</span></div><p><b>ทำคูณหรือหาร ก่อนบวกลบ</b><small>' + (S.q.b.length > 1 ? 'วงเล็บซ้อนกัน ทำวงในสุดก่อน' : 'ระดับเดียวกัน ทำจากซ้ายไปขวา') + '</small></p></div>' +
      '<div class="sv-stage"><div class="sv-log">' + S.log.map(function (l, i) { return '<div>' + (i ? '= ' : '') + l + '</div>'; }).join('') + '</div>' + (done ? '<div class="sv-big sv-new">= ' + S.e.n[0] + '</div>' : line()) + '</div>' +
      '<div class="sv-say sv-' + S.mood + '" role="status">' + face(S.mood) + '<p>' + S.msg + '</p><button type="button" class="u-hb" data-sv="say" aria-label="อ่านให้ฟัง">' + window.UI.svg('sound') + '</button></div>' +
      (done ? '' : '<div class="sv-pad">' + [1, 2, 3, 4, 5, 'x', 6, 7, 8, 9, 0].map(function (d) { return '<button type="button" data-sv="k' + d + '"' + off + (d === 'x' ? ' class="sv-x" aria-label="ลบ"' : '') + '>' + (d === 'x' ? '⌫' : d) + '</button>'; }).join('') + '</div>') +
      window.GameSay.foot('<button type="button" class="u-btn u-p sv-go" data-sv="ok"' + (S.ph === 'pick' || S.ph === 'type' && !S.num ? ' disabled' : '') + '>' + (done ? S.i + 1 < C.round ? 'ข้อถัดไป' : 'ดูผล' : S.ph === 'show' ? 'เข้าใจแล้ว ทำต่อ' : 'ตรวจคำตอบ') + '</button>') + '</div>';
  }
  function end() {
    var n = S.stars.filter(Boolean).length, N = C.round;
    return '<div class="u-pg u-narrow sv sv-end">' + face('yes') + '<h1>' + (n === N ? 'เก่งมาก ถูกหมดทุกข้อ' : 'ครบ ' + N + ' ข้อแล้ว') + '</h1><div class="sv-stars" role="img" aria-label="ได้ ' + n + ' ดาว จาก ' + N + '">' + S.stars.map(function (_, i) { return '<i style="--i:' + i + '"' + (i < n ? '' : ' class="sv-o"') + '>★</i>'; }).join('') + '</div><p>ได้ <b>' + n + '</b> ดาว จาก ' + N + ' ข้อ</p>' +
      (S.miss.length ? '<div class="sv-again"><b>ข้อที่น่าลองอีกครั้ง</b>' + S.miss.slice(0, 3).map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div>' : '') +
      '<div class="sv-two"><button type="button" class="u-btn" data-sv="set">เลือก Level</button><button type="button" class="u-btn u-p" data-sv="go">เล่นอีกครั้ง</button></div></div>';
  }
  function draw() {
    var f = document.activeElement, k = f && f.getAttribute && f.getAttribute('data-sv');
    env.render(S.scr === 'start' ? start() : S.scr === 'play' ? play() : end(), S.scr === S.was); S.was = S.scr;
    var app = document.getElementById('app'), b = k && app.querySelector('[data-sv="' + k + '"]');
    window.GameSay.bind(app, function () { if (S.scr === 'play') window.GameSay.tell(env, words()); });
    fit(app); if (b && !b.disabled) b.focus({ preventScroll: true });
  }
  function fit(app) { // โจทย์ยาวต้องอยู่ในบรรทัดเดียว ย่อตัวเลขจนพอดีกรอบ
    var l = app.querySelector('.sv-ln'); if (!l) return;
    l.style.fontSize = '';
    var s = parseFloat(getComputedStyle(l).fontSize), room = l.parentNode.clientWidth - 14;
    function wide() { return [].reduce.call(l.children, function (w, c) { return w + c.offsetWidth + s * .18; }, 0); }
    while (s > 16 && (l.scrollWidth > room || wide() > room)) l.style.fontSize = --s + 'px';
  }
  function act(a) {
    var v = a.slice(1), q = S.q, m = S.msg;
    if (a === 'go') begin();
    else if (a === 'set') { S.scr = 'start'; samples(); }
    else if (a === 'ok') check();
    else if (a === 'say') return window.GameSay.tell(env, words());
    else if (a === 'aid') { S.help = KEEP.help = !S.help; if (S.scr === 'play' && S.ph !== 'done') { S.aid = S.wrong = false; step(''); } }
    else if (a === 'br') { S.br = KEEP.br = !S.br; samples(); }
    else if (a.charAt(0) === 'l') S.lv = KEEP.lv = Number(v);
    else if (a.charAt(0) === 't') tap(Number(v));
    else if (a.charAt(0) === 'k') key(v);
    else if (a.charAt(0) === 'g') { // ต้องเหลืออย่างน้อยหนึ่งเครื่องหมาย
      var l = picks(C, S.signs), has = l.indexOf(v) >= 0;
      if (has && l.length === 1) return;
      S.signs = KEEP.signs = has ? S.signs.filter(function (s) { return s !== v; }) : S.signs.concat(v); samples();
    }
    draw(); voice(q, m);
  }
  function words() { // เสียง: โจทย์บรรทัดนี้กับคำบอก ข้อที่จบแล้วบอกคำตอบก่อน
    var l = S.ph === 'done' ? txt(S.q) + ' = ' + S.e.n[0] : txt(S.e);
    return [S.msg.indexOf(l) < 0 ? l : '', S.msg];
  }
  function voice(q, m) { // อ่านเองหลังกด: ข้อใหม่กับข้อที่จบอ่านครบ นอกนั้นอ่านเฉพาะคำบอกที่เปลี่ยน กดตัวเลขไม่อ่าน
    if (S.scr !== 'play') window.GameSay.hush();
    else if (S.q !== q || S.msg !== m) window.GameSay.auto(env, S.q !== q || S.ph === 'done' ? words() : S.msg);
  }
  document.addEventListener('click', function (ev) {
    if (!env || !env.alive() || !ev.target.closest) return;
    var b = ev.target.closest('[data-sv]'); if (b && !b.disabled) act(b.getAttribute('data-sv'));
  });
  document.addEventListener('keydown', function (ev) { // แป้นพิมพ์จริงบนคอม
    if (!env || !env.alive() || S.scr !== 'play' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var t = ev.target, on = t.getAttribute && t.getAttribute('data-sv') || '';
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) && t.type !== 'checkbox') return;
    if (/^\d$/.test(ev.key)) act('k' + ev.key);
    else if (ev.key === 'Backspace') act('kx');
    else if (ev.key === 'Enter' && (S.ph === 'type' && S.num && !S.wrong || (on ? !/^(t\d|set|say|aid)$/.test(on) : !/^(A|BUTTON|SUMMARY)$/.test(t.tagName)))) { ev.preventDefault(); act('ok'); } // พิมพ์เลขแล้ว Enter = ตรวจเสมอ
  });

  var G = function (app, e) {
    if (!env) window.addEventListener('resize', function () { if (env.alive()) fit(document); });
    env = e; C = e.cfg;
    S = { scr: 'start', help: KEEP.help, br: KEEP.br, lv: KEEP.lv, signs: KEEP.signs.slice() };
    if (!picks(C, S.signs).length) S.signs = [C.ops.charAt(0)];
    samples(); draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (e.alive()) fit(document); });
  };
  G.ui = true;
  G.face = face; // น้องเท่ากับ ใช้ใน choose.js ด้วย
  // check-site.js: ลองสุ่มทุกระดับกับเครื่องหมายทุกแบบ ทั้งมีและไม่มีวงเล็บ
  G.check = function (c) {
    var bad = [], ops = String(c.ops || '').split('');
    if (!ops.length || ops.some(function (o) { return ALL.indexOf(o) < 0; })) return ['ops ต้องเป็น + − × ÷'];
    if (!(c.round > 0) || !(c.tries > 0)) return ['round และ tries ต้องมากกว่า 0'];
    LV.forEach(function (l, lv) {
      if (!((c.levels || {})[l[0]] || {}).desc || !(c.levels[l[0]].signs > 0)) { bad.push(l[0] + ': ต้องมี desc และ signs'); return; }
      for (var m = 1; m < 1 << ops.length; m++) [false, true].forEach(function (br) {
        var signs = ops.filter(function (_, i) { return m >> i & 1; }), seen = [], q, e, i, v, n;
        try {
          for (n = 0; n < 20; n++) {
            q = make(c, lv, signs, null, br); if (seen.indexOf(txt(q)) < 0) seen.push(txt(q));
            if (q.o.length !== count(c, lv, signs) || br && q.o.length > 1 && !q.b.length) throw new Error('โจทย์ไม่ครบ ' + txt(q));
            for (e = q; e.o.length; e = shrink(e, i)) { i = first(e); v = calc(e.n[i], e.o[i], e.n[i + 1]); if (v < 0 || v % 1) throw new Error('ผลไม่ใช่จำนวนเต็ม ' + txt(q)); }
          }
          if (seen.length < 5) throw new Error('สุ่มได้แค่ ' + seen.length + ' โจทย์');
        } catch (x) { bad.push(l[0] + ' ' + signs.join('') + (br ? ' วงเล็บ' : '') + ': ' + x.message); }
      });
    });
    return bad;
  };
  (window.Games = window.Games || {}).solve = G;
})();
