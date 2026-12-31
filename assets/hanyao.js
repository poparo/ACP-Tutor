/* เกมฝึกหารยาวทีละขั้น: หาร → คูณ → ลบ → ดึงลง  ผลหารเขียนไว้ด้านบนตรงหลัก */
(function () {
  'use strict';
  window.Games = window.Games || {};
  var LEVELS = {
    easy: { name: 'ง่าย', desc: 'เลข 2 หลัก หารด้วย 2–5 ลงตัว', icon: '🐣' },
    mid: { name: 'กลาง', desc: 'เลข 2 หลัก หารด้วย 2–9 มีเศษ', icon: '🐥' },
    hard: { name: 'ยาก', desc: 'เลข 3 หลัก หารด้วย 2–9', icon: '🦊' }
  };
  var ROUND = 5;
  var COLNAME = { 1: ['หน่วย'], 2: ['สิบ', 'หน่วย'], 3: ['ร้อย', 'สิบ', 'หน่วย'] };

  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  function makeProblem(level) {
    var d, x, tries = 0;
    do {
      tries++;
      if (level === 'easy') { d = rnd(2, 5); x = d * rnd(Math.ceil(10 / d), Math.floor(99 / d)); }
      else if (level === 'mid') { d = rnd(2, 9); x = rnd(Math.max(20, d * 2), 99); }
      else { d = rnd(2, 9); x = rnd(100, 999); }
    } while (tries < 50 && (x < 10 || x % 10 === 0 && Math.random() < 0.7));
    return { x: x, d: d };
  }

  // build the list of steps for one problem
  function buildSteps(p) {
    var digits = String(p.x).split('').map(Number), n = digits.length, steps = [];
    var pos = 0, cur = digits[0], d = p.d, first = true;
    while (cur < d && pos < n - 1) {
      steps.push({ t: 'info', pos: pos, cur: cur, next: cur * 10 + digits[pos + 1],
        text: cur + ' น้อยกว่า ' + d + ' หารไม่ได้ เลยเอา ' + (cur * 10 + digits[pos + 1]) + ' มาหารแทน ช่องข้างบนเลข ' + cur + ' จึงเว้นว่างไว้' });
      pos++; cur = cur * 10 + digits[pos];
    }
    for (;;) {
      var q = Math.floor(cur / d), prod = q * d, diff = cur - prod;
      steps.push({ t: 'q', pos: pos, cur: cur, ans: q, first: first });
      steps.push({ t: 'mul', pos: pos, q: q, ans: prod });
      steps.push({ t: 'sub', pos: pos, cur: cur, prod: prod, ans: diff });
      first = false;
      if (pos === n - 1) { steps.push({ t: 'done', rem: diff }); break; }
      steps.push({ t: 'down', pos: pos, diff: diff, digit: digits[pos + 1] });
      pos++; cur = diff * 10 + digits[pos];
    }
    return { digits: digits, n: n, steps: steps };
  }

  window.Games.hanyao = function (app, h) {
    var esc = h.esc, st = null, Say = window.GameSay; // Say = เสียงอ่านเอง (stepgame.js)

    function menu() {
      var tiles = Object.keys(LEVELS).map(function (k) {
        var L = LEVELS[k];
        return '<button class="tile" data-level="' + k + '"><span class="big">' + L.icon + '</span><span class="name">' + L.name + '</span><span class="meta">' + L.desc + '</span></button>';
      }).join('');
      h.render('<h1>➗ ฝึกหารยาวทีละขั้น</h1><p class="sub">รอบละ ' + ROUND + ' ข้อ • ทำตามขั้น <b>หาร → คูณ → ลบ → ดึงลง</b> • ผลหารเขียนไว้ <b>ข้างบน</b> ให้ตรงหลัก</p>' +
        '<div class="grid">' + tiles + '</div>');
      app.querySelectorAll('[data-level]').forEach(function (b) { b.onclick = function () { startRound(b.getAttribute('data-level')); }; });
    }

    function startRound(level) {
      st = { level: level, idx: 0, perfect: 0, showTable: true };
      newProblem();
    }

    function newProblem() {
      var p = makeProblem(st.level), b = buildSteps(p);
      st.p = p; st.digits = b.digits; st.n = b.n; st.steps = b.steps; st.si = 0;
      st.q = new Array(b.n).fill(null); st.rows = []; st.typed = ''; st.wrong = 0; st.mistakes = 0; st.hint = ''; st.hintRow = null;
      draw();
    }

    function step() { return st.steps[st.si]; }

    function prompt(s) {
      var d = st.p.d;
      if (s.t === 'info') return s.text;
      if (s.t === 'q') return s.cur + ' ÷ ' + d + ' ได้เท่าไร? เขียนไว้ข้างบนตรงหลัก' + colName(s.pos);
      if (s.t === 'mul') return 'คูณกลับ: ' + s.q + ' × ' + d + ' = ?';
      if (s.t === 'sub') return 'ลบ: ' + s.cur + ' − ' + s.prod + ' = ?';
      if (s.t === 'down') return 'ดึงเลข ' + s.digit + ' ลงมาต่อท้าย';
      if (s.t === 'done') return '';
      return '';
    }
    function colName(pos) { return (COLNAME[st.n] || [])[pos] || ''; }

    // ---- drawing the long-division grid ----
    function cellsFor(text, end) { // right-align text ending at digit column `end`
      var out = {}, s = String(text);
      for (var i = 0; i < s.length; i++) out[end - (s.length - 1 - i)] = s[i];
      return out;
    }

    function gridHtml() {
      var n = st.n, s = step(), cols = n + 1, html = '';
      var activeRow = -1, activeCol = -1, focus = null;
      if (s.t === 'q') { activeRow = 'q'; activeCol = s.pos; }
      // focus box: the number we are dividing now
      if (s.t === 'q' || s.t === 'info') {
        var len = String(s.cur).length;
        focus = { row: st.rows.length ? st.rows.length - 1 : 'x', from: s.pos - len + 1, to: s.pos };
        if (s.t === 'info') focus.to = s.pos;
      }
      function cell(t, cls) { return '<div class="ld-c ' + (cls || '') + '">' + (t === undefined || t === null ? '' : esc(t)) + '</div>'; }
      function inFocus(row, c) { return focus && focus.row === row && c >= focus.from && c <= focus.to; }
      // header row: place-value names
      html += cell('', 'ld-name');
      for (var c = 0; c < n; c++) html += cell(COLNAME[n] ? COLNAME[n][c] : '', 'ld-name');
      // quotient row
      html += cell('', '');
      for (c = 0; c < n; c++) {
        if (activeRow === 'q' && activeCol === c) html += cell(st.typed || '?', 'ld-q ld-active');
        else html += cell(st.q[c], 'ld-q');
      }
      // dividend row
      html += cell(st.p.d, 'ld-div');
      for (c = 0; c < n; c++) html += cell(st.digits[c], 'ld-top' + (c === 0 ? ' ld-bracket' : '') + (inFocus('x', c) ? ' ld-focus' : ''));
      // work rows
      var rows = st.rows.slice();
      if (s.t === 'mul' || s.t === 'sub') {
        var ph = st.typed || '?';
        rows.push({ end: s.pos, text: ph, minus: s.t === 'mul', line: s.t === 'mul', pending: true });
      }
      rows.forEach(function (r, ri) {
        var m = cellsFor(r.text, r.end);
        html += cell(r.minus ? '−' : '', 'ld-minus');
        for (var c2 = 0; c2 < n; c2++) {
          var cls = (r.line ? 'ld-line ' : '') + (r.pending && m[c2] !== undefined ? 'ld-active ' : '') + (inFocus(ri, c2) ? 'ld-focus ' : '') + (r.dim === c2 ? 'ld-dim ' : '');
          html += cell(m[c2], cls);
        }
      });
      return '<div class="ld-wrap"><div class="ld-grid" style="grid-template-columns:repeat(' + cols + ',1.5em)">' + html + '</div></div>';
    }

    function tableHtml() {
      var d = st.p.d, s = step(), rows = '';
      for (var i = 1; i <= 9; i++) {
        var hl = (st.hintRow === i) ? ' class="hl"' : '';
        rows += '<li' + hl + '>' + d + ' × ' + i + ' = ' + (d * i) + '</li>';
      }
      return '<div class="ld-table"><button class="btn alt" data-toggle>' + (st.showTable ? 'ซ่อนสูตรคูณ' : '📋 ดูสูตรคูณแม่ ' + d) + '</button>' +
        (st.showTable ? '<ol>' + rows + '</ol>' : '') + '</div>';
    }

    function padHtml(s) {
      if (s.t === 'info') return '<div class="actions"><button class="btn green" data-ok data-autofocus>เข้าใจแล้ว ▶</button></div>';
      if (s.t === 'down') return '<div class="actions"><button class="btn green" data-ok data-autofocus>⬇️ ดึง ' + s.digit + ' ลงมา</button></div>';
      if (s.t === 'done') return '';
      var keys = '';
      for (var i = 1; i <= 9; i++) keys += '<button class="key" data-key="' + i + '">' + i + '</button>';
      if (s.t !== 'q') keys += '<button class="key alt" data-back>⌫</button><button class="key" data-key="0">0</button><button class="key green" data-enter>ตกลง</button>';
      else keys += '<button class="key k0" data-key="0">0</button>';
      return '<div class="keypad' + (s.t === 'q' ? ' single' : '') + '">' + keys + '</div>';
    }

    // เปลี่ยนระดับได้ระหว่างเล่น: กดแล้วเริ่มรอบใหม่ในระดับนั้น
    function levelBar() {
      return '<div class="lvls lvls3" role="group" aria-label="เปลี่ยนระดับ">' + Object.keys(LEVELS).map(function (k) {
        var L = LEVELS[k];
        return '<button class="lvl' + (st.level === k ? ' on' : '') + '" data-lv="' + k + '">' + L.icon + ' ' + L.name + '<small>' + L.desc + '</small></button>';
      }).join('') + '</div>';
    }
    function bindLevels() {
      app.querySelectorAll('[data-lv]').forEach(function (b) { b.onclick = function () { startRound(b.getAttribute('data-lv')); }; });
    }

    function draw() {
      var s = step(), p = st.p;
      if (s.t === 'done') return drawDone();
      var text = prompt(s);
      h.render('<div class="ar-top"><div class="qhead"><h1>➗ ' + p.x + ' ÷ ' + p.d + '</h1><span>ข้อ ' + (st.idx + 1) + '/' + ROUND + ' • ' + LEVELS[st.level].name + '</span></div>' + levelBar() + '</div>' +
        '<div class="ar-play"><div class="ld-layout"><div>' + gridHtml() + '</div>' + tableHtml() + '</div><div class="ar-side">' +
        '<div class="ld-prompt"><button class="speak" data-speak>🔊</button> ' + esc(text) + '</div>' +
        (st.hint ? '<div class="ld-hint">' + st.hint + '</div>' : '') + padHtml(s) + Say.box() + '</div></div>');
      bind();
      // อ่านเองขั้นละครั้ง (draw ถูกเรียกทุกครั้งที่กดตัวเลข)
      if (st.said !== s) { st.said = s; if (Say.on()) sayAll(); }
    }
    function sayAll() { h.speak(Say.list([st.hint, prompt(step())])); }

    function drawDone() {
      var p = st.p, q = Math.floor(p.x / p.d), r = p.x % p.d, ok = st.mistakes === 0;
      if (!st.counted) { st.counted = true; if (ok) st.perfect++; }
      var last = st.idx === ROUND - 1;
      h.render('<div class="ar-top"><div class="qhead"><h1>➗ ' + p.x + ' ÷ ' + p.d + '</h1><span>ข้อ ' + (st.idx + 1) + '/' + ROUND + '</span></div>' + levelBar() + '</div>' +
        '<div class="ar-play"><div class="ld-layout"><div>' + gridHtml() + '</div></div><div class="ar-side">' +
        (st.hint ? '<div class="ld-hint">' + st.hint + '</div>' : '') + '<div class="score"><div class="num">' + p.x + ' ÷ ' + p.d + ' = ' + q + (r ? ' เศษ ' + r : '') + '</div>' +
        '<div>ตรวจคำตอบ: ' + q + ' × ' + p.d + (r ? ' + ' + r : '') + ' = ' + p.x + ' ✔</div>' +
        '<div>' + (ok ? '⭐ เก่งมาก ไม่ผิดเลย!' : 'ทำเสร็จแล้ว ผิดไป ' + st.mistakes + ' ครั้ง ไม่เป็นไรนะ') + '</div></div>' +
        '<div class="actions"><button class="btn green" data-next data-autofocus>' + (last ? 'ดูผลรอบนี้ ▶' : 'ข้อถัดไป ▶') + '</button></div></div></div>');
      app.querySelector('[data-next]').onclick = function () {
        st.counted = false;
        if (last) return drawRound();
        st.idx++; newProblem();
      };
      bindLevels();
      if (Say.on()) h.speak(Say.list([st.hint, p.x + ' ÷ ' + p.d + ' = ' + q + (r ? ' เศษ ' + r : ''), ok ? 'เก่งมาก ไม่ผิดเลย' : 'ทำเสร็จแล้ว ไม่เป็นไรนะ']));
    }

    function drawRound() {
      var stars = st.perfect >= ROUND ? 3 : st.perfect >= 3 ? 2 : 1;
      if (window.SiteLog) window.SiteLog({ time: new Date().toISOString(), kid: (window.SiteKid && window.SiteKid()) || '', grade: '-', period: '-',
        subject: 'เกมหารยาว (' + LEVELS[st.level].name + ')', kind: 'เกม', score: st.perfect, total: ROUND, wrong: '', wrongText: 'ทำถูกโดยไม่ผิดเลย ' + st.perfect + ' ข้อ' });
      h.render('<div class="score"><div>ฝึกหารยาว ระดับ' + LEVELS[st.level].name + '</div><div class="num">ไม่ผิดเลย ' + st.perfect + ' / ' + ROUND + ' ข้อ</div>' +
        '<div class="stars">' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '</div></div>' +
        '<div class="actions"><button class="btn green" data-again data-autofocus>🔁 เล่นอีกรอบ</button><button class="btn" data-menu>เปลี่ยนระดับ</button><a class="btn alt" href="#/">🏠 หน้าแรก</a></div>');
      app.querySelector('[data-again]').onclick = function () { startRound(st.level); };
      app.querySelector('[data-menu]').onclick = menu;
      if (Say.on()) h.speak(Say.list(['จบรอบแล้ว ทำถูกโดยไม่ผิดเลย ' + st.perfect + ' ข้อ จาก ' + ROUND + ' ข้อ']));
    }

    function bind() {
      var s = step();
      bindLevels();
      var sp = app.querySelector('[data-speak]');
      if (sp) sp.onclick = sayAll;
      Say.bind(app, sayAll);
      var tg = app.querySelector('[data-toggle]');
      if (tg) tg.onclick = function () { st.showTable = !st.showTable; draw(); };
      var ok = app.querySelector('[data-ok]');
      if (ok) ok.onclick = advanceAuto;
      app.querySelectorAll('[data-key]').forEach(function (b) { b.onclick = function () { press(b.getAttribute('data-key')); }; });
      var bk = app.querySelector('[data-back]'); if (bk) bk.onclick = function () { st.typed = st.typed.slice(0, -1); draw(); };
      var en = app.querySelector('[data-enter]'); if (en) en.onclick = submit;
    }

    function press(k) {
      var s = step();
      if (s.t === 'q') { st.typed = k; submit(); return; }
      if (st.typed.length < 4) st.typed += k;
      draw();
    }

    function advanceAuto() {
      var s = step();
      if (s.t === 'down') {
        var last = st.rows[st.rows.length - 1];
        last.text = String(s.diff) + s.digit; last.end = s.pos + 1;
        if (s.diff === 0) last.dim = s.pos;
      }
      st.si++; st.hint = ''; st.hintRow = null; st.wrong = 0; st.typed = '';
      draw();
    }

    function submit() {
      var s = step();
      if (st.typed === '') return;
      var v = +st.typed, d = st.p.d;
      if (v === s.ans) {
        if (s.t === 'q') st.q[s.pos] = String(v);
        if (s.t === 'mul') st.rows.push({ end: s.pos, text: String(v), minus: true, line: true });
        if (s.t === 'sub') st.rows.push({ end: s.pos, text: String(v) });
        return advanceAuto();
      }
      st.mistakes++; st.wrong++;
      if (s.t === 'q') {
        var x = v * d;
        st.hintRow = v >= 1 && v <= 9 ? v : null;
        if (x > s.cur) st.hint = d + ' × ' + v + ' = ' + x + ' <b>มากเกิน ' + s.cur + '</b> ลองเลขที่น้อยลง';
        else st.hint = d + ' × ' + v + ' = ' + x + ' ยังเหลือ ' + (s.cur - x) + ' ซึ่ง <b>ยังหาร ' + d + ' ได้อีก</b> ลองเลขที่มากขึ้น';
      } else if (s.t === 'mul') {
        st.hintRow = s.q >= 1 && s.q <= 9 ? s.q : null;
        st.hint = 'ดูสูตรคูณแม่ ' + d + ' แถว ' + d + ' × ' + s.q;
      } else if (s.t === 'sub') {
        st.hint = 'ลองนับเพิ่มจาก ' + s.prod + ' ไปให้ถึง ' + s.cur + ' ว่าต้องนับเพิ่มอีกเท่าไร';
      }
      if (st.wrong >= 2) {
        st.hint = 'คำตอบที่ถูกคือ <b>' + s.ans + '</b> ' + (s.t === 'q' ? 'เพราะ ' + d + ' × ' + s.ans + ' = ' + (d * s.ans) + ' ไม่เกิน ' + s.cur : '') + ' จำไว้นะ แล้วไปขั้นต่อไป';
        st.typed = String(s.ans);
        var keep = st.hint;
        if (s.t === 'q') st.q[s.pos] = String(s.ans);
        if (s.t === 'mul') st.rows.push({ end: s.pos, text: String(s.ans), minus: true, line: true });
        if (s.t === 'sub') st.rows.push({ end: s.pos, text: String(s.ans) });
        st.si++; st.typed = ''; st.wrong = 0; st.hintRow = null;
        st.hint = keep;
        return draw();
      }
      st.typed = '';
      draw();
      if (Say.on()) h.speak(Say.list(['ยังไม่ถูก ลองใหม่นะ', st.hint]));
    }

    // keyboard: digits, Enter, Backspace
    if (!window.__hanyaoKeys) {
      window.__hanyaoKeys = true;
      document.addEventListener('keydown', function (e) {
        if (!st || !document.querySelector('.ld-grid') || location.hash.indexOf('#/game/hanyao') !== 0) return;
        var s = step(); if (!s) return;
        if (/^[0-9]$/.test(e.key) && (s.t === 'q' || s.t === 'mul' || s.t === 'sub')) { press(e.key); e.preventDefault(); }
        else if (e.key === 'Backspace' && st.typed) { st.typed = st.typed.slice(0, -1); draw(); e.preventDefault(); }
        else if (e.key === 'Enter' && (s.t === 'mul' || s.t === 'sub') && st.typed) { submit(); e.preventDefault(); }
      });
    }

    window.GameBack.menu = menu; menu();
  };
})();
