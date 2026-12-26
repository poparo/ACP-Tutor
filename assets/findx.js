/* เกมหาค่า x: สมการล้วน ไม่มีภาพ เช่น 2x ÷ 10 = 20 แตะตัวที่ต้องย้ายก่อน → ตัวนั้นข้าม = แล้วเครื่องหมายกลับ → พิมพ์คำตอบ จนเหลือ x ตัวเดียว
   ลำดับ: นอกวงเล็บก่อน · ไม่มีวงเล็บย้าย + − ก่อน แล้วค่อย × ÷ · วงเล็บที่มีแต่ตัวเลขคิดให้เสร็จก่อนย้าย
   ไม่จับเวลา ไม่มี Score Board · ดาว = ถูกตั้งแต่ครั้งแรก · ปิดผู้ช่วย = พิมพ์ค่า x เลย ผิดครั้งที่สองผู้ช่วยพาย้ายทีละตัว
   ปุ่มใส่ × = เขียน 3 × x แทน 3x · ปุ่มเศษส่วน = เขียนหารเป็นเศษส่วน
   ค่าของเกมมาจาก data/games/findx.json ดู docs/content-spec.md หัวข้อ 3.1 · ใช้น้องเท่ากับจาก assets/solve.js และ style .sv- ชุดเดียวกัน
   โจทย์ q = { t: สิ่งที่ทำกับ x ตามลำดับ [เครื่องหมาย, ตัวเลข], r: ฝั่งขวา, x: คำตอบ } ตัวท้ายอยู่นอกสุด จึงย้ายก่อน: 2(x + 3) = 14 คือ [[+,3],[×,2]]
   ช่องที่สามของตัวท้าย: 1 = ฝั่ง x อยู่ในวงเล็บเสมอ (x + 3) − 2 · [a, o, b] = ตัวเลขยังเป็นวงเล็บที่ต้องคิดก่อน (x + 2) × (3 × 2) */
(function () {
  'use strict';
  var LV = [['easy', 'ง่าย'], ['mid', 'กลาง'], ['hard', 'ยาก'], ['max', 'ยากที่สุด']], NAME = { '+': 'บวก', '−': 'ลบ', '×': 'คูณ', '÷': 'หาร' }, FLIP = { '+': '−', '−': '+', '×': '÷', '÷': '×' }, ALL = ['+', '−', '×', '÷'];
  var X = '<i class="fx-x">x</i>', AT = 'data-fx';
  var env = null, C = null, S = null, KEEP = { help: true, mul: false, frac: false, lv: 1, signs: ['+', '×'] }; // KEEP = ที่เลือกไว้ล่าสุด
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function any(a) { return a[rnd(0, a.length - 1)]; }
  function odds(p) { return Math.random() < p; }
  function whole(n) { return n % 1 === 0; }
  function P(o) { return o === '×' || o === '÷' ? 2 : 1; }
  function calc(a, o, b) { return o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b; }
  function fits(a, o, b, c) { // ผลของขั้นนี้อยู่ในช่วงของชั้น หารลงตัว ไม่ติดลบ
    if (o === '+') return a + b <= c.sum;
    if (o === '−') return a > b;
    if (o === '×') return Math.min(a, b) > 1 && Math.min(a, b) <= c.small && Math.max(a, b) <= c.big;
    return b > 1 && b <= c.small && a % b === 0 && a / b > 1 && a / b <= c.quot;
  }

  /* ---------- โจทย์ ---------- */
  function run(x, t) { return t.reduce(function (v, p) { return calc(v, p[0], p[1]); }, x); }
  function wrapped(t, i) { return i > 0 && (!!t[i][2] || P(t[i][0]) === 2 && P(t[i - 1][0]) === 1); } // ฝั่ง x ก่อนตัวนี้ต้องใส่วงเล็บ
  function nest(t) { return t.some(function (_, i) { return wrapped(t, i); }); }
  function sum(t) { var e = t[t.length - 1]; return e && Array.isArray(e[2]) ? e[2] : null; } // วงเล็บที่มีแต่ตัวเลข ต้องคิดก่อน
  function solved(t) { return t.slice(0, -1).concat([t[t.length - 1].slice(0, 2)]); }
  function swap(t, i) { return t.slice(i).every(function (p, j) { return P(p[0]) === P(t[i][0]) && !(j && p[2]); }); } // ย้ายตัวที่ i ก่อนแล้วคำตอบไม่เปลี่ยน
  function picks(c, signs) { return signs.filter(function (s) { return c.ops.indexOf(s) >= 0; }); }
  function limit(c, lv) { // ช่วงตัวเลขของชั้น แต่ละระดับตั้งทับได้
    var l = c.levels[LV[lv][0]], g = {};
    ['sum', 'leaf', 'big', 'small', 'quot'].forEach(function (k) { g[k] = l[k] || c[k]; });
    return g;
  }
  function moves(lv, pick) { return lv === 0 ? 1 : lv === 2 && !(pick.length === 1 && P(pick[0]) === 2) ? 3 : 2; } // × หรือ ÷ อย่างเดียว เลขใหญ่เกิน หยุดที่ 2
  function shape(lv, pick) { // เครื่องหมายของโจทย์หนึ่งข้อ ตามลำดับที่ทำกับ x
    var A = pick.filter(function (s) { return P(s) === 1; }), M = pick.filter(function (s) { return P(s) === 2; }), mixed = A.length && M.length, o, inn, own;
    function two(f) { return f.length < 2 ? [f[0], f[0]] : odds(.5) ? [f[0], f[1]] : [f[1], f[0]]; }
    if (lv === 0) return [any(pick)];
    if (lv === 1) return mixed ? [any(A), any(M)] : two(pick); // 2(x + 3) มีหนึ่งวงเล็บเสมอ
    if (lv === 2) { // ไม่มีวงเล็บ ย้าย 3 ครั้ง
      if (mixed) return M.length > 1 && odds(.6) ? (odds(.8) ? ['×', '÷'] : ['÷', '×']).concat(any(A)) : [any(M), any(A), any(A)];
      if (moves(lv, pick) === 2) return two(M);
      do o = [any(pick), any(pick), any(pick)]; while (!pick.every(function (s) { return o.indexOf(s) >= 0; }));
      return o;
    }
    do { // สองวงเล็บ: วงของ x กับวงของตัวเลข
      o = mixed && odds(.7) ? any(M) : any(pick); inn = A.length && (P(o) === 2 || odds(.7)) ? any(A) : any(pick);
      own = pick.filter(function (s) { return s !== '÷' || o !== '÷' || inn === '÷'; });
    } while (!own.length);
    return [inn, o, any(own)];
  }
  function parts(n, o, g) { // เขียน n เป็นวงเล็บที่มีแต่ตัวเลข
    var b = o === '+' ? rnd(1, Math.max(1, n - 1)) : o === '−' ? rnd(1, 9) : rnd(2, g.small || 2), a = o === '+' ? n - b : o === '−' ? n + b : o === '×' ? n / b : n * b;
    return whole(a) && a > 0 && a <= Math.max(100, (g.small || 0) * (g.small || 0)) && fits(a, o, b, g) ? [a, o, b] : null;
  }
  function make(c, lv, signs, seen) {
    var pick = picks(c, signs), g = limit(c, lv), k, kind, t, x, v, ok, p, q;
    function num(o) { return [o, P(o) === 2 ? rnd(2, g.small) : odds(.5) ? rnd(1, 9) : rnd(1, g.leaf)]; }
    function fit(p, i) { var o = p[0], n = p[1], r = fits(v, o, n, g) && !(i && o !== t[i - 1][0] && n === t[i - 1][1]); v = calc(v, o, n); return r; } // ไม่เอา x + 3 − 3
    for (k = 0; k < 60000; k++) {
      if (k % 400 === 0) kind = shape(lv, pick); // ใช้แบบเดิมสักพัก แบบที่หาเลขง่ายจะได้ไม่ออกบ่อยเกิน
      t = (lv === 3 ? kind.slice(0, 2) : kind).map(num);
      x = v = t[0][0] === '÷' ? t[0][1] * rnd(2, g.quot) : rnd(1, t[0][0] === '×' ? g.big : g.leaf);
      ok = t.every(fit); if (!ok) continue;
      if (lv === 1) t[1].push(1);
      if (lv === 3) { p = parts(t[1][1], kind[2], g); if (!p) continue; t[1].push(p); }
      q = { t: t, r: v, x: x };
      if (!(seen && seen.indexOf(txt(q)) >= 0)) return q;
    }
    if (seen) return make(c, lv, signs, null);
    throw new Error('data/games/findx.json: สุ่มโจทย์ไม่ได้ ' + LV[lv][0] + ' ' + pick.join(''));
  }

  /* ---------- เขียนสมการ ---------- */
  function fr(n, d) { return '<span class="fx-fra"><span class="fx-n">' + n + '</span><span class="fx-d">' + d + '</span></span>'; }
  function over(t) { for (var i = 0; S && S.frac && i < t.length; i++) if (t[i][0] === '÷') return i; return -1; } // ÷ ตัวนี้เขียนเป็นเศษส่วน
  function under(t) { return over(t) === t.length - 1; }
  function same(b) { return b; }
  // ฝั่งซ้าย: part(i, แบบ) วาดหนึ่งตัวที่ย้ายได้ แบบ f = หน้า x, d = ใต้เส้นเศษส่วน · B วาดวงเล็บ · F วาดเศษส่วน (ไม่ใส่ = เขียน ÷)
  function left(t, part, B, F) {
    var s = X, d = F ? over(t) : -1;
    t.forEach(function (p, i) {
      if (i === d) { s = F(s, part(i, 'd')); return; }
      var w = wrapped(t, i); if (w) s = B('(') + s + B(')');
      s = p[0] === '×' && (!i || w) ? part(i, 'f') + s : s + part(i, '');
    });
    return s;
  }
  function kind(t, i) { var k = ''; left(t, function (j, f) { if (j === i) k = f; return ''; }, same, function () { return ''; }); return k; }
  function sumOf(p, draw) { return draw && S.frac && p[1] === '÷' ? fr(p[0], p[2]) : p.join(' '); }
  function word(t, draw) { // ตัวที่ i เป็นข้อความ
    return function (i, k) {
      var o = t[i][0], n = t[i][1], p = t[i][2], s;
      if (Array.isArray(p)) { s = k === 'd' ? sumOf(p) : '(' + sumOf(p, draw) + ')'; return k === 'f' ? s + ' × ' : k ? s : ' ' + o + ' ' + s; }
      return k === 'f' ? n + (S && S.mul ? ' × ' : '') : k ? String(n) : ' ' + o + ' ' + n;
    };
  }
  function side(t) { return left(t, word(t, true), same, fr); }
  function bare(s) { return String(s).replace(/<[^>]+>/g, ''); }
  function txt(q) { return bare(left(q.t, word(q.t), same)) + ' = ' + q.r; }
  function html(q) { return side(q.t) + ' = ' + q.r; }
  function right(r) { return Array.isArray(r) ? sumOf(r, true) : r; }
  function put(t, x) { // แทน x ด้วยตัวเลข
    return bare(left(t, function (i, k) { return Array.isArray(t[i][2]) || k !== 'f' ? word(t)(i, k) : t[i][1] + ' × '; }, same)).replace('x', x);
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
  function br(t) { return side(t).indexOf('(') >= 0; } // มีวงเล็บบนจอจริง
  function why() { // ทำไมตัวที่แตะยังไม่ใช่ตัวแรก
    var t = S.e.t;
    return sum(t) ? under(t) ? 'ต้องคิดเลขใต้เส้นเศษส่วนก่อน' : 'ต้องคิดวงเล็บที่มีแต่ตัวเลขก่อน' : nest(t) ? br(t) ? 'ต้องย้ายตัวนอกวงเล็บก่อน' : 'ตัวบนเศษส่วนต้องย้ายทีหลัง' : 'ต้องย้ายบวกลบก่อน แล้วค่อยย้ายคูณหาร';
  }
  function note() { // บรรทัดเล็กในแถบกติกา
    var t = S.e.t;
    if (S.ph === 'done') return 'แทนค่า x กลับไป เพื่อตรวจคำตอบ';
    if (S.mv) return 'คิดเลขฝั่งขวา แล้วพิมพ์คำตอบ';
    if (sum(t)) return under(t) ? 'คิดเลขใต้เส้นเศษส่วนก่อน แล้วค่อยย้าย' : 'คิดวงเล็บที่มีแต่ตัวเลขก่อน แล้วค่อยย้าย';
    if (nest(t)) return br(t) ? 'นอกวงเล็บก่อน แล้วค่อยในวงเล็บ' : 'ตัวบนเศษส่วน ย้ายทีหลัง';
    if (t.length > 1) return swap(t, 0) ? 'ย้ายตัวท้ายก่อน คิดง่ายกว่า' : 'ย้ายบวกลบก่อน แล้วค่อยย้ายคูณหาร';
    return t[0][0] === '×' && !S.mul ? t[0][1] + 'x คือ ' + t[0][1] + ' × x' : 'ย้ายให้เหลือ x ตัวเดียว';
  }

  /* ---------- เล่น ---------- */
  function begin() { S.scr = 'play'; S.i = 0; S.stars = []; S.seen = []; S.miss = []; next(); }
  function next(q) { S.q = S.e = q || make(C, S.lv, S.signs, S.seen); S.seen.push(txt(S.q)); S.log = []; S.slip = S.aid = false; step(''); }
  function step(good) { // บรรทัดใหม่: แตะตัวที่ย้าย
    var t = S.e.t;
    S.num = ''; S.bad = 0; S.no = -1; S.mv = S.sum = S.fly = null; S.wrong = false; S.mood = good ? 'yes' : 'idle';
    S.full = !S.help && !S.aid; // ปิดผู้ช่วย: พิมพ์ค่า x เลย
    S.ph = S.full ? 'type' : 'pick';
    S.msg = S.full ? 'คิดในใจ แล้วพิมพ์ค่า x ได้เลย' : good + (sum(t) ? 'แตะตัวที่ต้องคิดก่อน' : t.length > 1 ? 'แตะตัวที่ต้องย้ายก่อน' : 'แตะตัวที่เหลือ ให้ x อยู่ตัวเดียว');
  }
  function sign(i) { return S.e.t[i].slice(0, 2).join(' '); }
  function work() { return S.sum || [S.e.r, FLIP[S.mv[0]], S.mv[1]]; } // เลขที่ต้องคิดตอนนี้
  function move(i, say) {
    var t = S.e.t, o = t[i][0], n = t[i][1], k = kind(t, i);
    var tell = k === 'd' ? n + ' ใต้เส้นเศษส่วนคือ ÷ ' + n + ' ย้าย ' : !k || S.mul ? '' : i ? n + ' หน้าวงเล็บคือ × ' + n + ' ย้าย ' : n + 'x คือ ' + n + ' × x ย้าย ';
    S.mv = t[i]; S.at = S.fly = i; S.old = S.e; S.e = { t: t.filter(function (_, j) { return j !== i; }), r: S.e.r };
    S.ph = 'type'; S.bad = 0; S.no = -1;
    S.msg = say + ' ' + tell + o + ' ' + n + ' ข้ามไปเป็น ' + FLIP[o] + ' ' + n + ' แล้ว ' + work().join(' ') + ' ได้เท่าไร';
  }
  function solveSum(say) { // คิดวงเล็บที่มีแต่ตัวเลข
    S.sum = sum(S.e.t); S.ph = 'type'; S.bad = 0; S.no = -1;
    S.msg = say + ' คิด' + (under(S.e.t) ? 'ใต้เส้นเศษส่วน' : 'ในวงเล็บ') + 'ก่อน ' + S.sum.join(' ') + ' ได้เท่าไร';
  }
  function tap(i) {
    if (S.ph !== 'pick') return;
    var t = S.e.t, last = t.length - 1, g = limit(C, S.lv), top = Math.max(100, g.sum, (g.big || 0) * (g.small || 0)), v = S.q.x, no = '', y;
    if (i === last) { S.mood = 'yes'; if (sum(t)) solveSum('ใช่เลย'); else move(i, 'ใช่เลย'); return; }
    if (!sum(t) && swap(t, i)) { // ย้ายตัวนี้ก่อนก็ถูก ยอมถ้าเลขยังลงตัวและไม่ใหญ่เกิน
      t.forEach(function (p, j) { if (j === i) return; v = calc(v, p[0], p[1]); no = no || (!whole(v) ? 'จะหารไม่ลงตัว' : v < 1 ? 'เลขจะไม่พอลบ' : v > top ? 'เลขจะใหญ่มาก' : ''); });
      if (!no) { S.mood = 'yes'; move(i, 'ได้เลย'); return; }
      S.mood = 'hint'; S.msg = 'ย้าย ' + sign(i) + ' ก่อนก็ได้ แต่' + no + ' ลองย้าย ' + sign(last) + ' ก่อนนะ'; return;
    }
    S.slip = true; S.no = i; S.mood = 'hint';
    if (++S.bad < C.tries) { S.msg = 'ยังก่อนนะ ' + why() + ' ลองได้อีก ' + (C.tries - S.bad) + ' ครั้ง'; return; }
    y = why(); if (sum(t)) solveSum(''); else move(last, y);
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
    if (S.full) return solo();
    var p = work(), a = p[0], o = p[1], b = p[2], r = calc(a, o, b);
    if (Number(S.num) === r) return pass('ถูกแล้ว ' + a + ' ' + o + ' ' + b + ' = ' + r + ' ');
    S.slip = S.wrong = true; S.mood = 'hint';
    if (++S.bad < 2) { S.msg = 'ยังไม่ใช่ ลองคิดแบบนี้ ' + help(a, o, b); return; }
    S.ph = 'show'; S.wrong = false; S.num = String(r); S.msg = 'คำตอบคือ ' + r + ' ' + proof(a, o, b);
  }
  function solo() { // ปิดผู้ช่วย: ตรวจค่า x
    var q = S.q, t = q.t, e = S.e, p, up, got = run(Number(S.num), t);
    if (Number(S.num) === q.x) {
      if (sum(e.t)) { S.log.push([e.t, e.r]); e = { t: solved(e.t), r: e.r }; }
      while (e.t.length) { p = e.t[e.t.length - 1]; up = e.t.slice(0, -1); S.log.push([e.t, e.r], [up, [e.r, FLIP[p[0]], p[1]]]); e = { t: up, r: calc(e.r, FLIP[p[0]], p[1]) }; }
      S.e = e; S.full = false; return finish();
    }
    S.slip = S.wrong = true; S.mood = 'hint';
    if (++S.bad < 2) { S.msg = 'ยังไม่ใช่ ' + (whole(got) && got >= 0 ? 'ลองแทน x ด้วย ' + S.num + ' แล้ว ' + put(t, S.num) + ' ได้ ' + got + ' ไม่ใช่ ' + q.r : sum(t) ? 'เริ่มจากคิด ' + sum(t).join(' ') + ' ก่อน' : 'เริ่มจากย้าย ' + sign(t.length - 1) + ' ข้ามไปก่อน'); return; }
    S.aid = true; step(''); S.mood = 'hint'; S.msg = 'ผู้ช่วยมาแล้ว มาย้ายทีละตัวกัน ' + S.msg;
  }
  function pass(good) {
    var p = work();
    if (S.sum) { S.log.push([S.e.t, S.e.r]); S.e = { t: solved(S.e.t), r: S.e.r }; return step(good); }
    S.log.push([S.old.t, p[0]], [S.e.t, p]); S.e = { t: S.e.t, r: calc(p[0], p[1], p[2]) };
    if (S.e.t.length) step(good); else finish();
  }
  function finish() {
    S.ph = 'done'; S.mood = 'yes'; S.mv = null; S.wrong = false; S.stars.push(!S.slip);
    if (S.slip) S.miss.push(S.q);
    S.msg = (S.slip ? 'ทำครบแล้ว' : 'เก่งมาก ได้ 1 ดาว') + ' ลองแทน x ดู ' + put(S.q.t, S.q.x) + ' = ' + S.q.r + ' ถูกเลย';
  }

  /* ---------- ภาพ ---------- */
  function face(m) { return window.Games.solve.face(m); }
  function B(b) { return '<i class="sv-br">' + b + '</i>'; }
  function tag(on, i, cls, label, w) { return on ? '<button type="button" class="' + cls + '" ' + AT + '="t' + i + '" aria-label="' + label + '">' + w + '</button>' : '<span class="' + cls + '">' + w + '</span>'; }
  function chip(i, k) { // หนึ่งตัวที่แตะได้
    var p = S.e.t[i], o = p[0], n = p[1], s = p[2], on = S.ph === 'pick', w;
    if (Array.isArray(s)) { // วงเล็บที่มีแต่ตัวเลข: คิด ไม่ใช่ย้าย
      w = k === 'd' ? sumOf(s) : '(' + sumOf(s, true) + ')';
      return (k ? '' : '<span>' + o + '</span>') + tag(on, i, 'fx-ch sv-k' + P(s[1]) + (S.sum ? ' fx-mv' : ''), 'วงเล็บ ' + s[0] + ' ' + NAME[s[1]] + ' ' + s[2], w) + (k === 'f' ? '<span>×</span>' : '');
    }
    return tag(on, i, 'fx-ch sv-k' + P(o) + (k === 'f' && !S.mul ? ' fx-fr' : '') + (on && S.no === i ? ' sv-no' : ''), NAME[o] + ' ' + n, k === 'f' && S.mul ? n + ' ×' : k ? n : o + ' ' + n);
  }
  function mark(o, b) { return '<span class="fx-ch sv-k' + P(o) + ' fx-mv fx-go"><b>' + o + '</b> ' + b + '</span>'; }
  function row(l, r, cls) {
    return '<div class="fx-l ' + (cls || 'fx-cur') + '">' + (/<(button|span|i class="sv-br")/.test(l) ? l : '<span>' + l + '</span>') + '</div><div class="' + (cls || '') + '">=</div><div class="' + (cls || '') + '">' + r + '</div>';
  }
  function eqs() { // ทุกบรรทัดในกรอบ เครื่องหมาย = ตรงกัน
    var e = S.e, done = S.ph === 'done', p, now;
    var h = (done ? S.log : S.frac && S.mv ? [] : S.log.slice(-2)).map(function (l) { return row(side(l[0]), right(l[1]), 'fx-old'); }).join('');
    if (done) return '<div class="fx-eq">' + h + row(X, e.r, 'fx-big') + '</div>';
    if (S.mv) h += row(left(S.old.t, function (i, k) { // บรรทัดก่อนย้าย เห็นเครื่องหมายที่ซ่อนอยู่
      return !k || i !== S.at ? word(S.old.t, true)(i, k) : k === 'f' ? '<span>' + S.mv[1] + ' <b class="fx-tm">×</b></span>' : '<b class="fx-tm">' + S.mv[1] + '</b>';
    }, same, fr), S.old.r, 'fx-old');
    if (S.mv) { p = work(); now = S.frac && p[1] === '÷' ? fr(p[0], mark(p[1], p[2])) : p[0] + ' ' + mark(p[1], p[2]); }
    h += row(left(e.t, chip, B, fr), S.mv ? now : e.r);
    if (S.ph !== 'pick') h += row(S.full ? X : S.sum ? sumOf(S.sum, true) : side(e.t), '<span class="sv-box' + (S.ph === 'show' ? ' sv-ok' : S.wrong ? ' sv-no' : '') + '">' + (S.num || '?') + '</span>', 'fx-ans');
    return '<div class="fx-eq">' + h + '</div>';
  }

  /* ---------- หน้าจอ ---------- */
  function sw(a, cls, on, body, say) { return '<button type="button" class="' + cls + '" role="switch" ' + AT + '="' + a + '" aria-checked="' + on + '"' + (say ? ' aria-label="' + say + '"' : '') + '>' + body + '</button>'; }
  function samples() { // ตัวอย่างใต้ชื่อระดับ เลือกอันสั้นให้พอดีปุ่ม
    S.ex = LV.map(function (_, i) {
      var l = [], n; while (l.length < 24) l.push(make(C, i, S.signs));
      n = l.filter(function (q) { return i && (i === 3 ? /\) × \(x \+/ : /^\d/).test(txt(q)); });
      return (n.length ? n : l).sort(function (a, b) { return txt(a).length - txt(b).length; })[0];
    });
  }
  function start() {
    var pick = picks(C, S.signs), m2 = C.ops.indexOf('×') >= 0, d2 = C.ops.indexOf('÷') >= 0;
    return '<div class="u-pg u-narrow sv sv-start fx fx-start"><header><img src="assets/games/findx.svg" alt="" width="320" height="200"><div><h1>หาค่า ' + X + '</h1><p class="u-mut">ย้ายข้างให้เหลือ x ตัวเดียว รอบละ ' + C.round + ' ข้อ ไม่จับเวลา</p></div></header>' +
      '<div class="sv-fld" role="group" aria-label="เลือกเครื่องหมาย"><span>เลือกเครื่องหมาย <small>แตะได้หลายอัน</small></span><div class="fx-four">' + ALL.map(function (s) {
        var no = C.ops.indexOf(s) < 0;
        return '<button type="button" class="sv-sg sv-k' + P(s) + '" ' + AT + '="g' + s + '" aria-pressed="' + (pick.indexOf(s) >= 0) + '" aria-label="' + NAME[s] + '"' + (no ? ' disabled' : '') + '>' + s + '<small>' + (no ? 'เริ่ม ป.2' : NAME[s]) + '</small></button>';
      }).join('') + '</div></div>' +
      '<div class="sv-fld" role="group" aria-label="เลือกระดับ"><span>เลือก Level</span><div class="fx-lvs">' + LV.map(function (l, i) {
        var q = S.ex[i], long = txt(q).length > 11, n = moves(i, pick);
        return '<button type="button" class="sv-lv" ' + AT + '="l' + i + '" aria-pressed="' + (S.lv === i) + '"><b>' + l[1] + '<small>' + (i === 2 && n < 3 ? 'ย้าย ' + n + ' ครั้ง' : C.levels[l[0]].desc) + '</small></b><span' + (long ? ' class="sv-long"' : '') + '>' + (long ? html(q).replace(/ ([+−×÷]) /g, '$1') : html(q)) + '</span></button>';
      }).join('') + '</div></div>' +
      (m2 || d2 ? '<div class="sv-three">' + sw('aid', 'sv-sw fx-s3', S.help, '<b>ผู้ช่วย</b><small><span>ช่วยทำ<wbr><span class="fx-one">ทีละขั้นตอน</span></span></small><i></i>') +
        sw('mul', 'sv-sw fx-s3', S.mul, '<b>ใส่ ×</b><em>' + (S.mul ? '3 × ' : '3') + X + '</em><i></i>', 'ใส่เครื่องหมายคูณหน้า x') +
        sw('fra', 'sv-sw fx-s3', S.frac, '<b>เศษส่วน</b><em>' + (S.frac ? fr(X, 2) : X + ' ÷ 2') + '</em><i></i>', 'เขียนหารเป็นเศษส่วน') + '</div>'
        : sw('aid', 'sv-sw', S.help, face(S.help ? 'yes' : 'idle') + '<span>ผู้ช่วย<small>ช่วยทำทีละขั้นตอน</small></span><i></i>')) +
      window.GameSay.foot('<button type="button" class="u-btn u-p u-wide sv-go" ' + AT + '="go">เริ่มเล่น</button>') + '</div>';
  }
  function play() {
    var done = S.ph === 'done', off = S.ph !== 'type' ? ' disabled' : '', more = /[×÷]/.test(C.ops);
    return '<div class="sv sv-play fx fx-play' + (done ? ' sv-fin' : '') + '"><div class="sv-hud"><span class="u-pl"><span class="fx-w">ข้อ </span><b>' + (S.i + 1) + '/' + C.round + '</b></span><span class="u-pl"><i>★</i> <b>' + S.stars.filter(Boolean).length + '</b></span>' + sw('aid', 'u-btn sv-aid', S.help, 'ผู้ช่วย<i></i>') +
      (more ? sw('mul', 'u-btn fx-tg', S.mul, '<span class="fx-w">ใส่</span><b>×</b>', 'ใส่เครื่องหมายคูณหน้า x') + sw('fra', 'u-btn fx-tg', S.frac, '<span class="fx-w">เศษส่วน</span><span class="fx-nw">' + fr('■', '■') + '</span>', 'เขียนหารเป็นเศษส่วน') : '') +
      '<button type="button" class="u-btn" ' + AT + '="set" aria-label="เลือก Level"><span class="fx-w">Level</span><span class="fx-nw">Lv</span></button></div>' +
      '<div class="sv-rule"><div><span class="sv-k1">+ ⇄ −</span>' + (more ? '<span class="sv-k2">× ⇄ ÷</span>' : '') + '</div><p><b>ข้าม = แล้วเปลี่ยนเครื่องหมาย</b><small>' + note() + '</small></p></div>' +
      '<div class="sv-stage">' + eqs() + '</div>' +
      '<div class="sv-say sv-' + S.mood + '" role="status">' + face(S.mood) + '<p>' + S.msg.replace(/ ([+−×÷=]) /g, '\u00a0$1\u00a0') + '</p><button type="button" class="u-hb" ' + AT + '="say" aria-label="อ่านให้ฟัง">' + window.UI.svg('sound') + '</button></div>' +
      (done ? '' : '<div class="sv-pad">' + [1, 2, 3, 4, 5, 'x', 6, 7, 8, 9, 0].map(function (d) { return '<button type="button" ' + AT + '="k' + d + '"' + off + (d === 'x' ? ' class="sv-x" aria-label="ลบ"' : '') + '>' + (d === 'x' ? '⌫' : d) + '</button>'; }).join('') + '</div>') +
      window.GameSay.foot('<button type="button" class="u-btn u-p sv-go" ' + AT + '="ok"' + (S.ph === 'pick' || S.ph === 'type' && !S.num ? ' disabled' : '') + '>' + (done ? S.i + 1 < C.round ? 'ข้อถัดไป' : 'ดูผล' : S.ph === 'show' ? 'เข้าใจแล้ว ทำต่อ' : 'ตรวจคำตอบ') + '</button>') + '</div>';
  }
  function end() {
    var n = S.stars.filter(Boolean).length, N = C.round;
    return '<div class="u-pg u-narrow sv sv-end fx">' + face('yes') + '<h1>' + (n === N ? 'เก่งมาก ถูกหมดทุกข้อ' : 'ครบ ' + N + ' ข้อแล้ว') + '</h1><div class="sv-stars" role="img" aria-label="ได้ ' + n + ' ดาว จาก ' + N + '">' + S.stars.map(function (_, i) { return '<i style="--i:' + i + '"' + (i < n ? '' : ' class="sv-o"') + '>★</i>'; }).join('') + '</div><p>ได้ <b>' + n + '</b> ดาว จาก ' + N + ' ข้อ</p>' +
      (S.miss.length ? '<div class="sv-again"><b>ข้อที่น่าลองอีกครั้ง</b>' + S.miss.slice(0, 3).map(function (q) { return '<span>' + html(q) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="sv-two"><button type="button" class="u-btn" ' + AT + '="set">เลือก Level</button><button type="button" class="u-btn u-p" ' + AT + '="go">เล่นอีกครั้ง</button></div></div>';
  }
  function find(k) { return document.getElementById('app').querySelector('[' + AT + '="' + k + '"]'); }
  function draw() {
    var f = document.activeElement, k = f && f.getAttribute && f.getAttribute(AT), b = S.fly != null && find('t' + S.fly), from = b && b.getBoundingClientRect();
    env.render(S.scr === 'start' ? start() : S.scr === 'play' ? play() : end(), S.scr === S.on); S.on = S.scr;
    window.GameSay.bind(document.getElementById('app'), function () { if (S.scr === 'play') window.GameSay.tell(env, words()); });
    fit(); if (from) fly(from); S.fly = null;
    b = k && find(k); if (b && !b.disabled) b.focus({ preventScroll: true });
  }
  function fit() { // ย่อตัวเลขจนกว้างพอดีกรอบ และสูงไม่ล้นจอ (ย่อเพราะสูงได้ไม่เกินหนึ่งในสี่)
    var l = document.getElementById('app').querySelector('.fx-eq'); if (!l) return;
    l.style.fontSize = '';
    var st = l.parentNode, s = parseFloat(getComputedStyle(l).fontSize), low = s * .75, room = st.clientWidth - 14, D = document.documentElement;
    function tall() { return st.scrollHeight > st.clientHeight + 1 || D.clientWidth < 700 && D.scrollHeight > window.innerHeight + 1; }
    while (s > 16 && (l.offsetWidth > room || s > low && tall())) l.style.fontSize = --s + 'px';
  }
  function fly(from) { // ตัวที่ย้ายกระโดดข้าม = แล้วเครื่องหมายกลับ
    var l = document.getElementById('app').querySelector('.fx-eq'), m = l && l.querySelector('.fx-go');
    if (!m || !m.animate || window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var b = m.firstChild, last = b.textContent, t = S.old.t, i = S.at, k = kind(t, i), known = k === 'f' && S.mul;
    function at(e) { return e.getBoundingClientRect(); }
    function jump(x, y, still) {
      m.classList.add('fx-fly'); b.textContent = FLIP[last];
      m.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)' }, { transform: 'translate(' + x / 2 + 'px,' + (Math.min(y, 0) - 34) + 'px) scale(1.15)' }, { transform: 'none' }], { duration: 850, easing: 'ease-in-out' });
      if (still) l.animate([{ transform: 'translateX(' + still + 'px)' }, { transform: 'none' }], { duration: 850, easing: 'ease-in-out' });
      setTimeout(function () { b.textContent = last; }, 430); setTimeout(function () { m.classList.remove('fx-fly'); }, 850);
    }
    if (!k) { jump(from.left - at(m).left, from.top - at(m).top, 0); return; }
    // เครื่องหมายที่ซ่อนอยู่โผล่ก่อน: 3x เปิดเป็น 3 × x และเศษส่วนเปิดเป็น x ÷ 2 แล้วค่อยข้ามไป
    var cell = l.querySelector('.fx-cur'), ex = cell.querySelector('.fx-x'), wrap = i === t.length - 1 && wrapped(t, i), pad = null, c, a, go, st, me, lead, z, room;
    if (wrap) { cell.insertAdjacentHTML('afterbegin', B('(')); cell.insertAdjacentHTML('beforeend', B(')')); }
    m.classList.add('fx-fly'); b.textContent = FLIP[last]; if (k === 'f') m.classList.add('fx-open');
    if (k === 'd') { pad = document.createElement('span'); pad.style.width = at(m).width + 'px'; cell.appendChild(pad); }
    c = at(cell); a = at(m); go = (pad ? at(pad).left : at(cell.firstElementChild).left - a.width - 5) - a.left;
    st = at(l.parentNode); me = at(l); lead = Math.min(0, a.left + go - me.left); // เผื่อที่ด้านซ้าย บรรทัดยาวให้ย่อลง
    z = Math.min(1, (st.width - 16) / (me.right - me.left - lead)); room = Math.max(0, st.left + 8 - me.left - lead * z);
    m.style.transform = 'translate(' + go + 'px,' + (c.top + c.height / 2 - a.top - a.height / 2) + 'px)'; l.style.transformOrigin = '0 50%'; l.style.transform = 'translateX(' + room + 'px) scale(' + z + ')';
    if (!known) b.animate([{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: .3 }, { transform: 'scale(1.5)', offset: .65 }, { transform: 'none' }], { duration: 700, easing: 'ease-out' });
    setTimeout(function () {
      if (!document.contains(m)) return;
      var m0 = at(m), x0 = at(ex).left, m1, still;
      if (pad) cell.removeChild(pad); if (wrap) { cell.removeChild(cell.firstElementChild); cell.removeChild(cell.lastElementChild); }
      m.classList.remove('fx-open'); m.style.transform = l.style.transform = '';
      still = x0 - at(ex).left; m1 = at(m); jump(m0.left - m1.left - still, m0.top - m1.top, still);
    }, known ? 450 : 1250);
  }
  function act(a) {
    var v = a.slice(1), q = S.q, m = S.msg;
    if (a === 'go') begin();
    else if (a === 'set') { S.scr = 'start'; samples(); }
    else if (a === 'ok') check();
    else if (a === 'say') return window.GameSay.tell(env, words());
    else if (a === 'aid') { // เปิดปิดกลางข้อได้ ปิดแล้วเริ่มข้อนั้นใหม่จากโจทย์เดิม
      S.help = KEEP.help = !S.help;
      if (S.scr === 'play' && S.ph !== 'done') { S.aid = false; if (S.mv) S.e = S.old; if (!S.help) { S.e = S.q; S.log = []; } step(''); }
    }
    else if (a === 'mul') S.mul = KEEP.mul = !S.mul;
    else if (a === 'fra') S.frac = KEEP.frac = !S.frac;
    else if (a.charAt(0) === 'l') S.lv = KEEP.lv = Number(v);
    else if (a.charAt(0) === 't') tap(Number(v));
    else if (a.charAt(0) === 'k') key(v);
    else if (a.charAt(0) === 'g') { // ต้องเหลืออย่างน้อยหนึ่งเครื่องหมาย
      var l = picks(C, S.signs), has = l.indexOf(v) >= 0;
      if (has && l.length === 1) return;
      S.signs = KEEP.signs = has ? S.signs.filter(function (s) { return s !== v; }) : S.signs.concat(v); samples();
    }
    draw();
    if (S.scr !== 'play') window.GameSay.hush(); // อ่านเองหลังกด: ข้อใหม่กับข้อที่จบอ่านครบ นอกนั้นอ่านเฉพาะคำบอกที่เปลี่ยน
    else if (S.q !== q || S.msg !== m) window.GameSay.auto(env, S.q !== q || S.ph === 'done' ? words() : S.msg);
  }
  function words() { return [S.ph === 'done' ? 'x = ' + S.q.x : S.ph === 'pick' || S.full ? txt(S.e) : '', S.msg]; }
  document.addEventListener('click', function (ev) {
    if (!env || !env.alive() || !ev.target.closest) return;
    var b = ev.target.closest('[' + AT + ']'); if (b && !b.disabled) act(b.getAttribute(AT));
  });
  document.addEventListener('keydown', function (ev) { // แป้นพิมพ์จริงบนคอม
    if (!env || !env.alive() || S.scr !== 'play' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var t = ev.target, on = t.getAttribute && t.getAttribute(AT) || '';
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) && t.type !== 'checkbox') return;
    if (/^\d$/.test(ev.key)) act('k' + ev.key);
    else if (ev.key === 'Backspace') act('kx');
    else if (ev.key === 'Enter' && (S.ph === 'type' && S.num && !S.wrong || (on ? !/^(t\d|set|say|aid|mul|fra)$/.test(on) : !/^(A|BUTTON|SUMMARY)$/.test(t.tagName)))) { ev.preventDefault(); act('ok'); } // พิมพ์เลขแล้ว Enter = ตรวจเสมอ
  });

  var G = function (app, e) {
    if (!env) window.addEventListener('resize', function () { if (env.alive()) fit(); });
    env = e; C = e.cfg;
    S = { scr: 'start', help: KEEP.help, mul: KEEP.mul, frac: KEEP.frac, lv: KEEP.lv, signs: KEEP.signs.slice() };
    if (!picks(C, S.signs).length) S.signs = [C.ops.charAt(0)];
    samples(); draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (e.alive()) fit(); });
  };
  G.ui = true;
  // check-site.js: ลองสุ่มทุกระดับกับเครื่องหมายทุกแบบ
  G.check = function (c) {
    var bad = [], ops = String(c.ops || '').split('');
    if (!ops.length || ops.some(function (o) { return ALL.indexOf(o) < 0; })) return ['ops ต้องเป็น + − × ÷'];
    if (!(c.round > 0) || !(c.tries > 0)) return ['round และ tries ต้องมากกว่า 0'];
    LV.forEach(function (l, lv) {
      if (!((c.levels || {})[l[0]] || {}).desc) { bad.push(l[0] + ': ต้องมี desc'); return; }
      for (var m = 1; m < 1 << ops.length; m++) {
        var signs = ops.filter(function (_, i) { return m >> i & 1; }), seen = [], q, n, s;
        try {
          for (n = 0; n < 20; n++) {
            q = make(c, lv, signs); s = txt(q); if (seen.indexOf(s) < 0) seen.push(s);
            if (q.t.length !== moves(lv, signs) || s.split('(').length - 1 !== [0, 1, 0, 2][lv]) throw new Error('โจทย์ไม่ตรงระดับ ' + s);
            if (run(q.x, q.t) !== q.r || !whole(q.x) || q.x < 1 || !whole(q.r) || q.r < 1) throw new Error('คำตอบไม่ใช่จำนวนนับ ' + s);
          }
          if (seen.length < 5) throw new Error('สุ่มได้แค่ ' + seen.length + ' โจทย์');
        } catch (x) { bad.push(l[0] + ' ' + signs.join('') + ': ' + x.message); }
      }
    });
    return bad;
  };
  (window.Games = window.Games || {}).findx = G;
})();
