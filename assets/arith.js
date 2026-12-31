/* เกมสอนบวก ลบ คูณ ทีละหลัก (ตั้งหลักแบบเดียวกับหารยาว) ไม่เก็บคะแนน
   บวก: บวกทีละหลัก → เขียนเลขหน่วย → ทดไปหลักถัดไป
   ลบ:  ลบทีละหลัก ถ้าลบไม่ได้ → ยืมจากหลักถัดไป
   คูณ: คูณทีละหลัก → บวกตัวทด → เขียน → ทด */
(function () {
  'use strict';
  window.Games = window.Games || {};

  var PLACE = ['หน่วย', 'สิบ', 'ร้อย', 'พัน', 'หมื่น'];
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function digitsOf(n) { return String(n).split('').map(Number); }
  // digit of n at column c when the number is right-aligned in W columns (null = no digit)
  function dig(n, c, W) {
    if (n === null || n === undefined) return null;
    var s = String(n), i = c - (W - s.length);
    return i >= 0 && i < s.length ? +s[i] : null;
  }
  function colName(c, W) { return 'หลัก' + PLACE[W - 1 - c]; }
  function toSpeech(t) {
    return String(t).replace(/<[^>]+>/g, '')
      .replace(/\s*=\s*\?/g, ' ได้เท่าไร').replace(/\+/g, ' บวก ').replace(/−/g, ' ลบ ').replace(/×/g, ' คูณ ')
      .replace(/=/g, ' เท่ากับ ').replace(/[?()]/g, ' ').replace(/[◀▶✔]/g, '');
  }

  /* ---------- problem makers ---------- */
  function noCarryAdd(a, b) { while (a || b) { if (a % 10 + b % 10 > 9) return false; a = Math.floor(a / 10); b = Math.floor(b / 10); } return true; }
  function noBorrowSub(a, b) { while (b) { if (a % 10 < b % 10) return false; a = Math.floor(a / 10); b = Math.floor(b / 10); } return true; }
  // every borrow must come from a column that is not 0 (ป.1–ป.2 ยังไม่ต้องยืมข้ามเลข 0)
  function simpleBorrow(a, b) {
    var A = digitsOf(a).reverse(), B = digitsOf(b).reverse(), cur = A.slice();
    for (var i = 0; i < A.length; i++) {
      var bb = B[i] || 0;
      if (cur[i] < bb) { if (i + 1 >= A.length || A[i + 1] === 0) return false; cur[i + 1]--; cur[i] += 10; }
    }
    return true;
  }
  function noCarryMul(a, m) { while (a) { if ((a % 10) * m > 9) return false; a = Math.floor(a / 10); } return true; }

  var OPS = {
    add: {
      sign: '+', icon: '➕', title: 'ฝึกบวกเลขทีละหลัก', label: 'ฝึกบวกเลข',
      intro: 'บวกจาก <b>หลักหน่วย</b> ก่อน ถ้าได้ 10 ขึ้นไป เขียนเลขหน่วยไว้ แล้ว <b>ทด</b> ไปหลักถัดไป',
      levels: {
        easy: { name: 'ง่าย', desc: 'เลข 2 หลัก ไม่มีทด', icon: '🐣', make: function () {
          var a, b; do { a = rnd(10, 89); b = rnd(10, 89); } while (!noCarryAdd(a, b) || a + b > 99); return [a, b]; } },
        mid: { name: 'กลาง', desc: 'เลข 2 หลัก มีทด', icon: '🐥', make: function () {
          var a, b; do { a = rnd(12, 79); b = rnd(5, 79); } while (noCarryAdd(a, b) || a + b > 99); return [a, b]; } },
        hard: { name: 'ยาก', desc: 'เลข 3 หลัก ทดหลายหลัก', icon: '🦊', make: function () {
          var a, b; do { a = rnd(100, 899); b = rnd(15, 499); } while (noCarryAdd(a, b) || a + b > 999); return [a, b]; } }
      }
    },
    sub: {
      sign: '−', icon: '➖', title: 'ฝึกลบเลขทีละหลัก', label: 'ฝึกลบเลข',
      intro: 'ลบจาก <b>หลักหน่วย</b> ก่อน ถ้าตัวบนน้อยกว่าตัวล่าง ลบไม่ได้ ต้อง <b>ยืม</b> 1 จากหลักถัดไปมาเป็น 10',
      levels: {
        easy: { name: 'ง่าย', desc: 'เลข 2 หลัก ไม่ต้องยืม', icon: '🐣', make: function () {
          var a, b; do { a = rnd(20, 99); b = rnd(1, a - 1); } while (!noBorrowSub(a, b) || b < 10 && Math.random() < 0.6); return [a, b]; } },
        mid: { name: 'กลาง', desc: 'เลข 2 หลัก ต้องยืม', icon: '🐥', make: function () {
          var a, b; do { a = rnd(21, 99); b = rnd(5, a - 1); } while (noBorrowSub(a, b) || !simpleBorrow(a, b)); return [a, b]; } },
        hard: { name: 'ยาก', desc: 'เลข 3 หลัก ยืมหลายหลัก', icon: '🦊', make: function () {
          var a, b; do { a = rnd(200, 999); b = rnd(15, a - 10); } while (noBorrowSub(a, b) || !simpleBorrow(a, b)); return [a, b]; } }
      }
    },
    mul: {
      sign: '×', icon: '✖️', title: 'ฝึกคูณเลขทีละหลัก', label: 'ฝึกคูณเลข',
      intro: 'คูณจาก <b>หลักหน่วย</b> ก่อน บวกตัว <b>ทด</b> ที่มีอยู่ ได้ 10 ขึ้นไปเขียนเลขหน่วยไว้ แล้วทดไปหลักถัดไป',
      levels: {
        easy: { name: 'ง่าย', desc: 'เลข 2 หลัก คูณ 2–4 ไม่มีทด', icon: '🐣', make: function () {
          var a, m; do { m = rnd(2, 4); a = rnd(11, 44); } while (!noCarryMul(a, m)); return [a, m]; } },
        mid: { name: 'กลาง', desc: 'เลข 2 หลัก คูณ 2–9 มีทด', icon: '🐥', make: function () {
          var a, m; do { m = rnd(2, 9); a = rnd(12, 99); } while (noCarryMul(a, m)); return [a, m]; } },
        hard: { name: 'ยาก', desc: 'เลข 3 หลัก คูณ 2–9', icon: '🦊', make: function () {
          var a, m; do { m = rnd(2, 9); a = rnd(102, 999); } while (noCarryMul(a, m)); return [a, m]; } }
      }
    }
  };

  /* ---------- step builders ----------
     ask  = เด็กพิมพ์คำตอบ  target: 'scratch' (กระดาษทด) | 'res' (แถวคำตอบ) | 'mark' (ตัวทด/ตัวยืม ด้านบน)
     info = อธิบาย แล้วกดปุ่มไปต่อ   do = สิ่งที่เขียนลงในตารางเมื่อทำขั้นนี้เสร็จ */
  function addSteps(a, b, W) {
    var steps = [], carry = 0;
    for (var c = W - 1; c >= 0; c--) {
      var ta = dig(a, c, W), tb = dig(b, c, W), nm = colName(c, W);
      if (ta === null && tb === null) {
        if (carry) steps.push({ t: 'info', col: c, text: nm + ' ไม่มีเลขให้บวกแล้ว มีแต่ตัวทด ' + carry + ' เขียน ' + carry + ' ลงไปในคำตอบได้เลย',
          btn: '✏️ เขียน ' + carry + ' ลงไป', res: [[c, carry]] });
        break;
      }
      var terms = [ta, tb].filter(function (x) { return x !== null; });
      if (terms.length === 1 && !carry) {
        steps.push({ t: 'info', col: c, text: nm + ' มีแค่เลข ' + terms[0] + ' ตัวเดียว ไม่มีอะไรมาบวก เขียน ' + terms[0] + ' ลงไปได้เลย',
          btn: '✏️ เขียน ' + terms[0] + ' ลงไป', res: [[c, terms[0]]] });
        continue;
      }
      var s = terms.reduce(function (x, y) { return x + y; }, 0) + carry;
      var expr = terms.join(' + ') + (carry ? ' + ' + carry + ' (ทด)' : '');
      steps.push({ t: 'ask', target: 'scratch', col: c, expr: expr, ans: s,
        text: nm + ': ' + expr + ' = ?', hint: carry ? 'อย่าลืมบวกตัวทด ' + carry + ' ที่อยู่ข้างบนด้วยนะ' : 'ลองนับต่อจาก ' + Math.max.apply(null, terms) + ' ไปอีก ' + Math.min.apply(null, terms),
        res: s < 10 ? [[c, s]] : null, ok: s < 10 ? 'ได้ ' + s + ' ไม่ถึง 10 เขียน ' + s + ' ลงใน' + nm + 'เลย ไม่ต้องทด' : null });
      if (s >= 10) {
        steps.push({ t: 'ask', target: 'res', col: c, ans: s % 10,
          text: 'ได้ ' + s + ' คือ ' + Math.floor(s / 10) + ' สิบ กับ ' + (s % 10) + ' หน่วย เขียนเลขอะไรลงใน' + nm + '?',
          hint: s + ' = ' + (s - s % 10) + ' + ' + (s % 10) + ' เขียนเลข <b>ตัวหลัง</b> คือเลขหน่วยของ ' + s });
        steps.push({ t: 'ask', target: 'mark', col: c - 1, ans: Math.floor(s / 10),
          text: 'เหลือ ' + Math.floor(s / 10) + ' สิบ ทดไปไว้บน' + colName(c - 1, W) + ' ทดเท่าไร?',
          hint: s + ' มีสิบอยู่ ' + Math.floor(s / 10) + ' ตัว ทดเลข <b>ตัวหน้า</b> ไป' });
        carry = Math.floor(s / 10);
      } else carry = 0;
    }
    return steps;
  }

  function subSteps(a, b, W) {
    var steps = [], cur = [];
    for (var i = 0; i < W; i++) cur.push(dig(a, i, W));
    for (var c = W - 1; c >= 0; c--) {
      var t = cur[c], bb = dig(b, c, W), nm = colName(c, W);
      if (bb === null) {
        var lead = c === 0 && t === 0;
        steps.push({ t: 'info', col: c, text: lead ? nm + ' เหลือ 0 และไม่มีตัวลบ เลข 0 ที่อยู่หน้าสุด ไม่ต้องเขียน' :
          nm + ' ไม่มีตัวลบ (ลบด้วย 0) เขียน ' + t + ' ลงไปได้เลย', btn: lead ? 'เข้าใจแล้ว ▶' : '✏️ เขียน ' + t + ' ลงไป', res: lead ? null : [[c, t]] });
        continue;
      }
      if (t < bb) {
        var lend = cur[c - 1], ln = colName(c - 1, W);
        steps.push({ t: 'info', col: c, text: nm + ': ' + t + ' ลบ ' + bb + ' ไม่ได้ เพราะ ' + t + ' น้อยกว่า ' + bb + ' ต้องยืม 1 สิบ จาก' + ln,
          btn: '🤝 ยืมจาก' + ln });
        steps.push({ t: 'ask', target: 'mark', col: c - 1, strike: c - 1, ans: lend - 1,
          text: ln + ' มี ' + lend + ' ให้ยืมไป 1 เหลือเท่าไร? (' + lend + ' − 1)', hint: lend + ' เอาออก 1 ลองนับถอยหลัง 1 ตัว' });
        steps.push({ t: 'ask', target: 'mark', col: c, strike: c, ans: t + 10,
          text: 'ยืมมา 1 สิบ = 10 ' + nm + ' จึงมี 10 + ' + t + ' = ?', hint: '10 กับ ' + t + ' รวมกันเขียนเป็น 1 ตามด้วย ' + t });
        cur[c - 1] = lend - 1; cur[c] = t + 10; t += 10;
      }
      var d = t - bb;
      steps.push({ t: 'ask', target: 'res', col: c, ans: d, text: nm + ': ' + t + ' − ' + bb + ' = ?',
        hint: 'ลองนับเพิ่มจาก ' + bb + ' ไปให้ถึง ' + t + ' ว่าต้องนับเพิ่มอีกเท่าไร' });
    }
    return steps;
  }

  function mulSteps(a, m, W) {
    var steps = [], carry = 0;
    for (var c = W - 1; c >= 0; c--) {
      var t = dig(a, c, W), nm = colName(c, W);
      if (t === null) {
        if (carry) steps.push({ t: 'info', col: c, text: nm + ' ไม่มีเลขให้คูณแล้ว มีแต่ตัวทด ' + carry + ' เขียน ' + carry + ' ลงไปในคำตอบได้เลย',
          btn: '✏️ เขียน ' + carry + ' ลงไป', res: [[c, carry]] });
        break;
      }
      var p = t * m, v = p + carry;
      steps.push({ t: 'ask', target: 'scratch', col: c, expr: t + ' × ' + m, ans: p, table: t,
        text: nm + ': ' + t + ' × ' + m + ' = ?', hint: 'ดูสูตรคูณแม่ ' + m + ' แถว ' + m + ' × ' + t,
        res: !carry && v < 10 ? [[c, v]] : null, ok: !carry && v < 10 ? 'ได้ ' + v + ' ไม่ถึง 10 เขียน ' + v + ' ลงใน' + nm + 'เลย' : null });
      if (carry) steps.push({ t: 'ask', target: 'scratch', col: c, expr: p + ' + ' + carry + ' (ทด)', ans: v,
        text: 'บวกตัวทดที่อยู่ข้างบน: ' + p + ' + ' + carry + ' = ?', hint: 'ลองนับต่อจาก ' + p + ' ไปอีก ' + carry,
        res: v < 10 ? [[c, v]] : null, ok: v < 10 ? 'ได้ ' + v + ' ไม่ถึง 10 เขียน ' + v + ' ลงใน' + nm + 'เลย' : null });
      if (v >= 10) {
        steps.push({ t: 'ask', target: 'res', col: c, ans: v % 10,
          text: 'ได้ ' + v + ' คือ ' + Math.floor(v / 10) + ' สิบ กับ ' + (v % 10) + ' หน่วย เขียนเลขอะไรลงใน' + nm + '?',
          hint: 'เขียนเลข <b>ตัวหลัง</b> ของ ' + v });
        steps.push({ t: 'ask', target: 'mark', col: c - 1, ans: Math.floor(v / 10),
          text: 'เหลือ ' + Math.floor(v / 10) + ' สิบ ทดไปไว้บน' + colName(c - 1, W) + ' ทดเท่าไร?', hint: 'ทดเลข <b>ตัวหน้า</b> ของ ' + v });
        carry = Math.floor(v / 10);
      } else carry = 0;
    }
    return steps;
  }

  function answerOf(op, a, b) { return op === 'add' ? a + b : op === 'sub' ? a - b : a * b; }
  function build(op, a, b) {
    var W = Math.max(String(a).length, String(b).length, String(answerOf(op, a, b)).length);
    var steps = op === 'add' ? addSteps(a, b, W) : op === 'sub' ? subSteps(a, b, W) : mulSteps(a, b, W);
    steps.push({ t: 'done' });
    return { W: W, steps: steps };
  }

  function makeGame(op) {
    var O = OPS[op];
    var game = function (app, h) {
      var esc = h.esc, st = null, done = 0;
      var auto = true; try { auto = localStorage.getItem('arithAuto') !== '0'; } catch (e) {}

      function menu() {
        var tiles = Object.keys(O.levels).map(function (k) {
          var L = O.levels[k];
          return '<button class="tile" data-level="' + k + '"><span class="big">' + L.icon + '</span><span class="name">' + L.name + '</span><span class="meta">' + L.desc + '</span></button>';
        }).join('');
        h.render('<h1>' + O.icon + ' ' + O.title + '</h1><p class="sub">' + O.intro + '</p><div class="grid">' + tiles + '</div>');
        app.querySelectorAll('[data-level]').forEach(function (b) { b.onclick = function () { st = { level: b.getAttribute('data-level') }; newProblem(); }; });
      }

      function newProblem() {
        var ab = O.levels[st.level].make(), b = build(op, ab[0], ab[1]);
        st.a = ab[0]; st.b = ab[1]; st.W = b.W; st.steps = b.steps; st.si = 0;
        st.mark = {}; st.strike = {}; st.res = {}; st.lines = []; st.typed = ''; st.wrong = 0; st.mistakes = 0;
        st.hint = ''; st.good = ''; st.spoken = -1; st.showTable = op === 'mul';
        draw();
      }
      function step() { return st.steps[st.si]; }

      function gridHtml() {
        var W = st.W, s = step(), html = '', sign = O.sign;
        var focusCol = s && s.t !== 'done' ? s.col : -1;
        function cell(t, cls) { return '<div class="ld-c ' + (cls || '') + '">' + (t === undefined || t === null ? '' : esc(t)) + '</div>'; }
        function pend(target, c) { return s && s.t === 'ask' && s.target === target && s.col === c; }
        html += cell('', 'ld-name');
        for (var c = 0; c < W; c++) html += cell(PLACE[W - 1 - c], 'ld-name');
        // carry / borrow row
        html += cell('', 'ar-mark');
        for (c = 0; c < W; c++) html += pend('mark', c) ? cell(st.typed || '?', 'ar-mark ld-active') : cell(st.mark[c], 'ar-mark');
        // first number
        html += cell('', '');
        for (c = 0; c < W; c++) html += cell(dig(st.a, c, W), (st.strike[c] ? 'ar-strike ' : '') + (c === focusCol ? 'ld-focus' : ''));
        // second number with the sign
        html += cell(sign, 'ld-minus ld-line ar-sign');
        for (c = 0; c < W; c++) html += cell(dig(st.b, c, W), 'ld-line ' + (c === focusCol ? 'ld-focus' : ''));
        // answer row
        var lead = s.t === 'done' ? leadingZeros() : {};
        html += cell('', 'ar-res');
        for (c = 0; c < W; c++) html += pend('res', c) ? cell(st.typed || '?', 'ar-res ld-active') : cell(st.res[c], 'ar-res' + (lead[c] ? ' ld-dim' : ''));
        return '<div class="ld-wrap"><div class="ld-grid" style="grid-template-columns:repeat(' + (W + 1) + ',1.5em)">' + html + '</div></div>';
      }
      function leadingZeros() {
        var out = {};
        for (var c = 0; c < st.W - 1; c++) { if (st.res[c] === 0 || st.res[c] === undefined) out[c] = true; else break; }
        return out;
      }

      function scratchHtml() {
        var s = step(), items = st.lines.filter(function (l) { return s.t === 'done' || l.col === s.col; })
          .map(function (l) { return '<li>' + esc(l.expr) + ' = <b>' + l.ans + '</b></li>'; });
        if (s.t === 'ask' && s.target === 'scratch') items.push('<li class="hl">' + esc(s.expr) + ' = <b>' + esc(st.typed || '?') + '</b></li>');
        var box = '<div class="ld-table ar-scratch"><b>🧮 กระดาษทด</b>' + (items.length ? '<ol>' + items.join('') + '</ol>' : '<p class="ar-empty">ยังไม่มี</p>') + '</div>';
        if (op !== 'mul') return box;
        var m = st.b, rows = '';
        for (var i = 1; i <= 9; i++) rows += '<li' + (s.table === i && st.wrong ? ' class="hl"' : '') + '>' + m + ' × ' + i + ' = ' + (m * i) + '</li>';
        return box + '<div class="ld-table"><button class="btn alt" data-toggle>' + (st.showTable ? 'ซ่อนสูตรคูณ' : '📋 ดูสูตรคูณแม่ ' + m) + '</button>' +
          (st.showTable ? '<ol>' + rows + '</ol>' : '') + '</div>';
      }

      function padHtml(s) {
        if (s.t === 'info') return '<div class="actions"><button class="btn green" data-ok data-autofocus>' + esc(s.btn) + '</button></div>';
        var keys = '';
        for (var i = 1; i <= 9; i++) keys += '<button class="key" data-key="' + i + '">' + i + '</button>';
        keys += '<button class="key alt" data-back>⌫</button><button class="key" data-key="0">0</button><button class="key green" data-enter>ตกลง</button>';
        return '<div class="keypad">' + keys + '</div>';
      }

      function head() {
        return '<div class="qhead"><h1>' + O.icon + ' ' + st.a + ' ' + O.sign + ' ' + st.b + '</h1><span>' + O.levels[st.level].name +
          (done ? ' • ทำไปแล้ว ' + done + ' ข้อ' : '') + '</span></div>';
      }

      // เปลี่ยนระดับได้ระหว่างเล่น: กดแล้วเริ่มข้อใหม่ในระดับนั้นทันที
      function levelBar() {
        return '<div class="lvls lvls3" role="group" aria-label="เปลี่ยนระดับ">' + Object.keys(O.levels).map(function (k) {
          var L = O.levels[k];
          return '<button class="lvl' + (st.level === k ? ' on' : '') + '" data-lv="' + k + '">' + L.icon + ' ' + L.name + '<small>' + L.desc + '</small></button>';
        }).join('') + '</div>';
      }
      function bindLevels() {
        app.querySelectorAll('[data-lv]').forEach(function (b) { b.onclick = function () { st.level = b.getAttribute('data-lv'); newProblem(); }; });
      }

      function draw() {
        var s = step();
        if (s.t === 'done') return drawDone();
        // จอกว้าง (แท็บเล็ต/คอม): ตารางอยู่ซ้าย โจทย์กับแป้นตัวเลขอยู่ขวา จะได้ไม่ล้นจอ
        h.render('<div class="ar-top">' + head() + levelBar() + '</div><div class="ar-play">' +
          '<div class="ld-layout"><div>' + gridHtml() + '</div>' + scratchHtml() + '</div><div class="ar-side">' +
          (st.good ? '<div class="ar-good">✔ ' + esc(st.good) + '</div>' : '') +
          '<div class="ld-prompt"><button class="speak" data-speak title="อ่านให้ฟัง">🔊</button> ' + esc(s.text) + '</div>' +
          (st.hint ? '<div class="ld-hint">' + st.hint + '</div>' : '') + padHtml(s) +
          '<label class="ar-auto"><input type="checkbox" data-auto' + (auto ? ' checked' : '') + '> อ่านโจทย์ให้ฟังเอง</label></div></div>');
        bind();
        if (auto && st.spoken !== st.si) { st.spoken = st.si; h.speak([st.good, s.text].filter(Boolean).map(toSpeech)); }
      }

      function drawDone() {
        var ans = answerOf(op, st.a, st.b), ok = st.mistakes === 0;
        done++;
        var check = op === 'add' ? 'ตรวจคำตอบ: ' + ans + ' − ' + st.b + ' = ' + st.a + ' ✔' :
          op === 'sub' ? 'ตรวจคำตอบ: ' + ans + ' + ' + st.b + ' = ' + st.a + ' ✔' : st.b + ' ชุด ชุดละ ' + st.a + ' รวมเป็น ' + ans;
        var msg = ok ? '⭐ เก่งมาก ไม่ผิดเลย!' : 'ทำเสร็จแล้ว ผิดไป ' + st.mistakes + ' ครั้ง ไม่เป็นไรนะ';
        h.render('<div class="ar-top">' + head() + levelBar() + '</div><div class="ar-play">' +
          '<div class="ld-layout"><div>' + gridHtml() + '</div>' + scratchHtml() + '</div><div class="ar-side">' +
          '<div class="score"><div class="num">' + st.a + ' ' + O.sign + ' ' + st.b + ' = ' + ans + '</div><div>' + esc(check) + '</div><div>' + msg + '</div></div>' +
          '<div class="actions"><button class="btn green" data-next data-autofocus>ข้อถัดไป ▶</button><button class="btn" data-menu>เปลี่ยนระดับ</button><a class="btn alt" href="#/">🏠 หน้าแรก</a></div></div></div>');
        app.querySelector('[data-next]').onclick = newProblem;
        app.querySelector('[data-menu]').onclick = menu;
        bindLevels();
        if (auto) h.speak(toSpeech(st.a + ' ' + O.sign + ' ' + st.b + ' = ' + ans + ' ' + (ok ? 'เก่งมาก ไม่ผิดเลย' : 'ทำเสร็จแล้ว เก่งมาก')));
      }

      function bind() {
        var s = step();
        bindLevels();
        var sp = app.querySelector('[data-speak]'); if (sp) sp.onclick = function () { h.speak([st.good, s.text].filter(Boolean).map(toSpeech)); };
        var tg = app.querySelector('[data-toggle]'); if (tg) tg.onclick = function () { st.showTable = !st.showTable; draw(); };
        var au = app.querySelector('[data-auto]'); if (au) au.onchange = function () { auto = au.checked; try { localStorage.setItem('arithAuto', auto ? '1' : '0'); } catch (e) {} };
        var ok = app.querySelector('[data-ok]'); if (ok) ok.onclick = function () { finish(s, null); };
        app.querySelectorAll('[data-key]').forEach(function (b) { b.onclick = function () { press(b.getAttribute('data-key')); }; });
        var bk = app.querySelector('[data-back]'); if (bk) bk.onclick = back;
        var en = app.querySelector('[data-enter]'); if (en) en.onclick = submit;
      }
      function press(k) { if (st.typed.length < 3) st.typed += k; draw(); }
      function back() { st.typed = st.typed.slice(0, -1); draw(); }

      // write what this step produces into the grid, then go to the next step
      function finish(s, note) {
        if (s.target === 'scratch') st.lines.push({ col: s.col, expr: s.expr, ans: s.ans });
        if (s.target === 'res') st.res[s.col] = s.ans;
        if (s.target === 'mark') st.mark[s.col] = s.ans;
        if (s.strike !== undefined) st.strike[s.strike] = true;
        (s.res || []).forEach(function (r) { st.res[r[0]] = r[1]; });
        st.si++; st.typed = ''; st.wrong = 0; st.good = note || s.ok || ''; st.hint = '';
        draw();
      }

      function submit() {
        var s = step();
        if (s.t !== 'ask' || st.typed === '') return;
        if (+st.typed === s.ans) { st.hint = ''; return finish(s, null); }
        st.mistakes++; st.wrong++;
        if (st.wrong >= 2) {
          st.hint = 'คำตอบที่ถูกคือ <b>' + s.ans + '</b> จำไว้นะ แล้วไปขั้นต่อไป';
          st.si++; st.typed = ''; st.wrong = 0; st.good = '';
          if (s.target === 'scratch') st.lines.push({ col: s.col, expr: s.expr, ans: s.ans });
          if (s.target === 'res') st.res[s.col] = s.ans;
          if (s.target === 'mark') st.mark[s.col] = s.ans;
          if (s.strike !== undefined) st.strike[s.strike] = true;
          (s.res || []).forEach(function (r) { st.res[r[0]] = r[1]; });
          return draw();
        }
        st.hint = 'ยังไม่ถูก ลองใหม่นะ ' + (s.hint || '');
        st.typed = '';
        draw();
        if (auto) h.speak(toSpeech('ยังไม่ถูก ลองใหม่นะ ' + (s.hint || '')));
      }

      // keyboard: digits, Enter, Backspace
      game.keys = function (e) {
        if (!st || !st.steps || !document.querySelector('.ld-grid')) return;
        var s = step(); if (!s) return;
        if (/^[0-9]$/.test(e.key) && s.t === 'ask') { press(e.key); e.preventDefault(); }
        else if (e.key === 'Backspace' && st.typed) { back(); e.preventDefault(); }
        else if (e.key === 'Enter' && s.t === 'ask' && st.typed) { submit(); e.preventDefault(); }
      };
      window.GameBack.menu = menu; menu();
    };
    game.label = O.label;
    return game;
  }

  Object.keys(OPS).forEach(function (op) { window.Games[op] = makeGame(op); });
  document.addEventListener('keydown', function (e) {
    var m = /^#\/game\/(add|sub|mul)\b/.exec(location.hash);
    if (m && window.Games[m[1]].keys) window.Games[m[1]].keys(e);
  });
  window.ArithTest = { build: build, OPS: OPS, toSpeech: toSpeech }; // ให้ทดสอบได้
})();
