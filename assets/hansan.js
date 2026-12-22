/* เกมหารสั้นทีละหลัก (ป.2): เขียนผลหารไว้ใต้เส้น เศษเขียนตัวเล็กไว้หน้าเลขถัดไป ใช้เครื่องเล่นใน stepgame.js */
(function () {
  'use strict';
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  var COL = { 2: ['สิบ', 'หน่วย'], 3: ['ร้อย', 'สิบ', 'หน่วย'] };

  function pick(level) {
    var d, x, t, o;
    for (;;) {
      if (level === 'easy') { d = rnd(2, 4); t = d * rnd(1, Math.floor(9 / d)); o = d * rnd(0, Math.floor(9 / d)); return { x: t * 10 + o, d: d }; }
      if (level === 'mid') { d = rnd(2, 8); x = rnd(d * 10 + 1, 99); if (Math.floor(x / 10) % d && x % d === 0) return { x: x, d: d }; }
      else { d = rnd(2, 9); x = rnd(100, 999); if (x % 100) return { x: x, d: d }; }
    }
  }

  function make(level) {
    var p = pick(level), d = p.d, ds = String(p.x).split('').map(Number), n = ds.length, steps = [], pos = 0, cur = ds[0], col = COL[n];
    if (cur < d) {
      steps.push({ t: 'info', pos: 0, cur: cur, btn: 'เข้าใจแล้ว ▶', text: cur + ' น้อยกว่า ' + d + ' ยังหารไม่ได้ เลยเอา ' + (cur * 10 + ds[1]) + ' มาหารแทน' });
      pos = 1; cur = cur * 10 + ds[1];
    }
    for (; pos < n; pos++) {
      var q = Math.floor(cur / d), rem = cur - q * d, last = pos === n - 1;
      steps.push(qStep(pos, cur, q, d, col[pos]));
      if (level !== 'easy') steps.push(remStep(pos, cur, q, d, rem, last ? null : ds[pos + 1]));
      if (!last) cur = rem * 10 + ds[pos + 1];
    }
    var Q = Math.floor(p.x / d), R = p.x % d;
    return { key: p.x + '/' + d, head: p.x + ' ÷ ' + d, steps: steps, view: view, ds: ds, d: d, x: p.x,
      sum: p.x + ' ÷ ' + d + ' = ' + Q + (R ? ' เศษ ' + R : ''), more: 'ตรวจคำตอบ: ' + Q + ' × ' + d + (R ? ' + ' + R : '') + ' = ' + p.x + ' ✔' };
  }
  function qStep(pos, cur, q, d, name) {
    return { t: 'q', pos: pos, cur: cur, one: true, fields: [{ u: '', ans: q }], text: 'หลัก' + name + ' ' + cur + ' ÷ ' + d + ' = ? เขียนไว้ใต้เส้น',
      ok: cur + ' ÷ ' + d + ' ได้ ' + q, why: 'เพราะ ' + q + ' × ' + d + ' = ' + (q * d) + ' ไม่เกิน ' + cur,
      hint: function (v) {
        var x = v[0] * d;
        return x > cur ? v[0] + ' × ' + d + ' = ' + x + ' <b>มากเกิน ' + cur + '</b> ลองเลขที่น้อยลง' : v[0] + ' × ' + d + ' = ' + x + ' ยังเหลือ ' + (cur - x) + ' ซึ่ง <b>ยังหาร ' + d + ' ได้อีก</b> ลองเลขที่มากขึ้น';
      } };
  }
  function remStep(pos, cur, q, d, rem, nextDigit) {
    var p = q * d, end = nextDigit === null;
    return { t: 'rem', pos: pos, cur: cur, rem: rem, one: true, fields: [{ u: '', ans: rem }],
      text: q + ' × ' + d + ' = ' + p + ' เหลือเศษเท่าไร ' + cur + ' − ' + p + ' = ?',
      ok: end ? (rem ? 'เหลือเศษ ' + rem : 'หารลงตัว ไม่มีเศษ') : rem ? 'เขียนเศษ ' + rem + ' ตัวเล็กไว้หน้าเลข ' + nextDigit + ' อ่านเป็น ' + (rem * 10 + nextDigit) : 'ไม่มีเศษ ไปหลักถัดไปได้เลย',
      why: 'เพราะ ' + cur + ' − ' + p + ' = ' + rem,
      hint: function (v) { return v[0] >= d ? 'เศษต้องน้อยกว่าตัวหาร ' + d + ' นะ' : 'นับเพิ่มจาก ' + p + ' ไปให้ถึง ' + cur + ' ว่าต้องนับอีกเท่าไร'; } };
  }

  function view(s, st) {
    var q = st.q, n = q.ds.length, res = [], car = [], tail = '', i, html = '', now = s ? s.pos : -1;
    for (i = 0; i < st.si; i++) { // ขั้นที่ทำเสร็จแล้ว
      var a = q.steps[i];
      if (a.t === 'q') res[a.pos] = a.fields[0].ans;
      if (a.t === 'rem') { if (a.pos === n - 1) tail = a.rem ? 'เศษ ' + a.rem : ''; else if (a.rem) car[a.pos + 1] = a.rem; }
    }
    var from = !s ? n : car[now] || s.cur < 10 ? now : now - 1; // ช่องที่กำลังหารอยู่
    function c(t, k) { return '<div class="ld-c ' + (k || '') + '">' + (t === undefined ? '' : t) + '</div>'; }
    html += c('') + q.ds.map(function (_, j) { return c(COL[n][j], 'ld-name'); }).join('') + c('');
    html += c(q.d + ' )', 'ld-div') + q.ds.map(function (g, j) {
      var ask = s && s.t === 'rem' && j === now + 1;
      return c((ask ? '<sup class="hs-car ld-active">' + (st.vals[0] || '?') + '</sup>' : car[j] ? '<sup class="hs-car">' + car[j] + '</sup>' : '') + g, 'hs-top' + (s && s.t !== 'rem' && j >= from && j <= now ? ' ld-focus' : ''));
    }).join('') + c('');
    html += c('') + q.ds.map(function (_, j) { return s && s.t === 'q' && j === now ? c(st.vals[0] || '?', 'ld-q ld-active') : c(res[j], 'ld-q'); }).join('') +
      c(s && s.t === 'rem' && now === n - 1 ? 'เศษ <span class="ld-active">' + (st.vals[0] || '?') + '</span>' : tail, 'hs-tail');
    var rows = '', hl = s && s.t === 'q' && st.last ? st.last[0] : 0;
    for (i = 1; i <= 9; i++) rows += '<li' + (hl === i ? ' class="hl"' : '') + '>' + i + ' × ' + q.d + ' = ' + i * q.d + '</li>';
    return '<div class="ld-layout"><div class="ld-wrap"><div class="ld-grid hs-grid" style="grid-template-columns:1.5em repeat(' + n + ',1.5em) auto">' + html + '</div></div><div class="ld-table"><b>สูตรคูณแม่ ' + q.d + '</b><ol>' + rows + '</ol></div></div>';
  }

  function lv(name, icon, desc, id) { return { name: name, icon: icon, desc: desc, make: function () { return make(id); } }; }
  window.Games = window.Games || {};
  window.Games.hansan = window.StepGame({
    icon: '➗', title: 'ฝึกหารสั้นทีละหลัก', log: 'หารสั้น',
    intro: 'รอบละ 5 ข้อ • หารจาก <b>ซ้ายไปขวา</b> ทีละหลัก • ผลหารเขียนไว้ <b>ใต้เส้น</b> • เศษเขียนตัวเล็กไว้หน้าเลขถัดไป',
    modes: [{ id: 'm', levels: {
      easy: lv('ง่าย', '🐣', 'เลข 2 หลัก หารลงตัวทุกหลัก', 'easy'),
      mid: lv('กลาง', '🐥', 'เลข 2 หลัก มีเศษไปหลักถัดไป', 'mid'),
      hard: lv('ยาก', '🦊', 'เลข 3 หลัก อาจเหลือเศษ', 'hard')
    } }]
  });
})();
