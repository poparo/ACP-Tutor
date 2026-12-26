/* เกมโจทย์ปัญหา: อ่านเรื่องชุดเดียวกับเกมเลือกประโยคสัญลักษณ์ แล้วเลือกเล่นได้ 2 แบบ
   เรียงประโยคสัญลักษณ์ = แตะตัวเลข เครื่องหมาย และวงเล็บมาเรียงเอง · หาคำตอบ = กดตัวเลขตอบ
   2 เครื่องหมายขึ้นไปใส่วงเล็บทุกครั้ง ลืมใส่ = เตือน ไม่นับว่าผิด · ไม่จับเวลา ไม่มี Score Board · ดาว = ถูกตั้งแต่ครั้งแรก
   ค่าของเกมมาจาก data/games/problem.json เรื่องและช่วงเลขมาจาก data/games/choose.json ดู docs/content-spec.md หัวข้อ 3.1
   ใช้เรื่องกับภาพจาก assets/choose.js น้องเท่ากับจาก assets/solve.js และ style .sv- .cs- ชุดเดียวกัน */
(function () {
  'use strict';
  var MODE = ['เรียงประโยคสัญลักษณ์', 'หาคำตอบ'];
  var env = null, C = null, S = null, KEEP = { help: true, lv: 1, mode: 0, signs: ['+', '×'] }; // KEEP = ที่เลือกไว้ล่าสุด
  function kit() { return window.Games.choose.kit; }
  function face(m) { return window.Games.solve.face(m); }
  function has(l, x) { return l.indexOf(x) >= 0; }
  function letters(f) { return f.match(/[a-d]/g); }

  /* ---------- ประโยคที่เด็กเรียง: S.n ตัวเลข S.o เครื่องหมาย S.b วงเล็บ เป็นช่วง [ตัวเลขแรก, ตัวเลขสุดท้าย] ---------- */
  function same(a, b) { // เท่ากันไม่ว่าเลขอะไร 2 × 4 กับ 4 × 2 จึงถูกทั้งคู่ แต่แบบที่บังเอิญได้คำตอบเท่ากันไม่ถูก
    for (var i = 0, v, x, y; i < 3; i++) {
      v = {}; 'abcd'.split('').forEach(function (k) { v[k] = 1 + Math.random() * 9; });
      x = kit().val(a, v); y = kit().val(b, v); if (!(Math.abs(x - y) < 1e-7 * (1 + Math.abs(x)))) return false;
    }
    return true;
  }
  function wide(i) { // เครื่องหมายตัวที่ i ทำกับตัวเลขช่วงไหน
    var l = i, r = i + 1;
    S.b.forEach(function (b) { if (b[1] === i) l = Math.min(l, b[0]); if (b[0] === i + 1) r = Math.max(r, b[1]); });
    return [l, r];
  }
  function mine(l, r) { // ช่องที่เรียงไว้ → ต้นไม้ { l, o, r } แบบเดียวกับ choose.js
    if (l === undefined) { l = 0; r = S.n.length - 1; }
    if (l === r) return S.n[l];
    function inside(i) { return S.b.some(function (b) { return b[0] >= l && b[1] <= r && b[0] <= i && i < b[1] && !(b[0] === l && b[1] === r); }); }
    var i = l; while (inside(i)) i++;
    return { l: mine(l, i), o: S.o[i], r: mine(i + 1, r) };
  }
  function text(t, v, top) { return t.o ? (top ? '' : '(') + text(t.l, v) + ' ' + t.o + ' ' + text(t.r, v) + (top ? '' : ')') : String(v[t]); }
  function one(t) { return t.replace(/ /g, '\u00a0'); } // ประโยคในข้อความต้องไม่ขาดกลางบรรทัด
  function full() { return S.n.every(Boolean) && S.o.every(Boolean); }
  function lack() { return S.o.length - 1 - S.b.length; } // ยังขาดวงเล็บกี่คู่

  /* ---------- เล่น ---------- */
  function begin() { S.scr = 'play'; S.i = 0; S.stars = []; S.past = []; S.miss = []; next(); }
  function none(n) { var a = []; while (n--) a.push(null); return a; }
  function next() {
    var q = S.q = kit().make(C, S.lv, S.signs, S.past), n = letters(q.t.f).length;
    S.past.push(q); q.f = kit().tree(q.t.f); q.unit = q.k.split('กี่').pop(); q.tiles = kit().mix('abcd'.slice(0, n).split(''));
    S.ph = 'go'; S.bad = 0; S.num = ''; S.old = S.no = S.br = S.told = false; S.n = none(n); S.o = none(n - 1); S.b = [];
    tell(S.mode ? 'อ่านเรื่อง แล้วกดตัวเลขตอบ' : 'แตะตัวเลขกับเครื่องหมาย เรียงให้ตรงกับเรื่อง');
  }
  function tell(t, mood) { S.msg = t; S.mood = mood || 'idle'; }
  function put(k) { // ไปลงช่องว่างแรกของชนิดนั้น
    if (S.ph !== 'go' || S.mode) return; S.no = S.br = false;
    if (k === '()') {
      if (!S.o.every(Boolean)) return tell('วางตัวเลขกับเครื่องหมายให้ครบก่อน แล้วค่อยใส่วงเล็บ');
      S.br = true; return tell('แตะเครื่องหมายที่ต้องทำก่อน แล้ววงเล็บจะครอบให้');
    }
    var row = /[a-d]/.test(k) ? S.n : S.o, i = row.indexOf(null);
    if (i < 0) return tell('ช่องเต็มแล้ว แตะตัวที่อยากเปลี่ยนเพื่อเอาออก');
    row[i] = k; tell(!full() ? S.msg : lack() ? 'ครบทุกช่องแล้ว ใส่วงเล็บด้วยนะ กด ( )' : 'ครบแล้ว กดตรวจคำตอบได้เลย');
  }
  function off(row, i) { if (S.ph === 'go') { S.no = S.br = false; row[i] = null; tell('เอาออกแล้ว แตะตัวใหม่ใส่ช่องนี้ได้'); } }
  function wrap(i) { // ใส่วงเล็บครอบเครื่องหมายที่แตะ แตะซ้ำ = เอาวงเล็บออก
    var w = wide(i), at = -1; S.no = false;
    S.b.forEach(function (b, k) { if (b[0] === w[0] && b[1] === w[1]) at = k; });
    if (at >= 0) S.b.splice(at, 1);
    else if (w[0] === 0 && w[1] === S.n.length - 1) return tell('อันนี้ทำเป็นขั้นสุดท้าย ไม่ต้องใส่วงเล็บ แตะอันที่ทำก่อน', 'hint');
    else S.b.push(w);
    S.br = lack() > 0; tell(S.br ? 'แตะเครื่องหมายที่ทำเป็นขั้นต่อไป' : 'ใส่วงเล็บครบแล้ว กดตรวจคำตอบได้เลย');
  }
  function key(d) {
    if (S.ph !== 'go' || !S.mode) return;
    if (S.old) { S.num = ''; S.old = false; } // ตอบผิดแล้วพิมพ์ใหม่ เริ่มจากว่าง
    S.no = false; S.num = d === 'x' ? S.num.slice(0, -1) : ((S.num === '0' ? '' : S.num) + d).slice(0, 4);
  }
  function check() {
    if (S.ph === 'done') { if (++S.i === C.round) S.scr = 'end'; else next(); return; }
    var q = S.q, m, t;
    if (S.mode) {
      if (!S.num || S.old) return;
      if (Number(S.num) === q.ans) return finish();
      S.bad++; S.no = S.old = true; if (S.bad >= C.answers) return finish(true);
      m = q.no.filter(function (e) { return kit().val(kit().tree(e.f), q.v) === Number(S.num); })[0]; // เลขนี้มาจากวิธีที่มักเข้าใจผิดไหม
      return tell(m ? one(m.t) + ' ได้ ' + S.num + ' ยังไม่ใช่นะ ' + m.why : 'ยังไม่ใช่ ลองคิดแบบนี้ ' + one(q.yes[0].t), 'hint');
    }
    if (!full() || S.no) return;
    if (lack() > 0) { S.br = true; return tell('อย่าลืมวงเล็บ แตะเครื่องหมายที่ต้องทำก่อน'); } // เตือน ไม่นับว่าผิด
    t = mine(); if (same(t, q.f)) return finish();
    S.bad++; S.no = true; if (S.bad >= C.tries) return finish(true);
    m = q.no.filter(function (e) { return same(kit().tree(e.f), t); })[0];
    tell('ยังไม่ตรงกับเรื่อง ' + (m ? m.why : q.yes[0].why) + ' ลองได้อีก ' + (C.tries - S.bad) + ' ครั้ง', 'hint');
  }
  function finish(told) {
    var star = !S.bad; S.stars.push(star); if (!star) S.miss.push(S.q.yes[0].t + ' = ' + S.q.ans);
    S.ph = 'done'; S.br = S.no = false; S.told = !!told;
    tell(told ? 'มาดูเฉลยทีละขั้นด้วยกันนะ' : star ? 'เก่งมาก ถูกตั้งแต่ครั้งแรก ได้ 1 ดาว' : 'ถูกแล้ว ข้อหน้าลองให้ถูกตั้งแต่ครั้งแรกนะ', told ? 'idle' : 'yes');
  }

  /* ---------- หน้าจอ ---------- */
  function btn(a, cls, body, more) { return '<button type="button" class="' + cls + '" data-pb="' + a + '"' + (more || '') + '>' + body + '</button>'; }
  function sw(cls, body) { return btn('aid', cls, body + '<i></i>', ' role="switch" aria-checked="' + S.help + '"'); }
  function paint(t) { return t.replace(/[()]/g, '<u>$&</u>'); }
  function k(o) { return 'sv-k' + kit().P(o); }
  function start() {
    var K = kit(), on = K.picks(C, S.signs);
    return '<div class="u-pg u-narrow sv sv-start pb-start"><header><img src="assets/games/problem.svg" alt="" width="320" height="200"><div><h1>โจทย์ปัญหา</h1><p class="u-mut">อ่านเรื่อง แล้วคิดเป็นเลขเอง รอบละ ' + C.round + ' ข้อ ไม่จับเวลา</p></div></header>' +
      '<div class="sv-fld" role="group" aria-label="เลือกแบบเล่น"><span>เลือกแบบเล่น</span><div class="sv-two">' + MODE.map(function (m, i) {
        return btn('mode:' + i, 'sv-lv', m + '<small>' + (i ? 'กดตัวเลขตอบ' : 'แตะเรียงเลขกับเครื่องหมาย') + '</small>', ' aria-pressed="' + (S.mode === i) + '"');
      }).join('') + '</div></div>' +
      '<div class="sv-fld" role="group" aria-label="เลือกเครื่องหมาย"><span>เลือกเครื่องหมาย <small>แตะได้หลายอัน</small></span><div class="cs-four">' + K.ALL.map(function (s) {
        var no = !has(C.ops, s);
        return btn('sign:' + s, 'sv-sg ' + k(s), s + '<small>' + (no ? 'เริ่ม ป.2' : K.NAME[s]) + '</small>', ' aria-pressed="' + has(on, s) + '" aria-label="' + K.NAME[s] + '"' + (no ? ' disabled' : ''));
      }).join('') + '</div></div>' +
      '<div class="sv-fld" role="group" aria-label="เลือกระดับ"><span>เลือก Level</span><div class="sv-three">' + K.LV.map(function (l, i) {
        return btn('lv:' + i, 'sv-lv', l[1] + '<small>' + K.size(C, i, S.signs) + ' เครื่องหมาย</small>', ' aria-pressed="' + (S.lv === i) + '"');
      }).join('') + '</div></div>' +
      sw('sv-sw', face(S.help ? 'yes' : 'idle') + '<span>ผู้ช่วย<small>วาดภาพจากเรื่องให้ดู</small></span>') +
      window.GameSay.foot(btn('go', 'u-btn u-p u-wide sv-go', 'เริ่มเล่น')) + '</div>';
  }
  function line() { // ช่องที่เรียง แตะเพื่อเอาออก ตอนใส่วงเล็บ แตะเครื่องหมายเพื่อครอบ
    function br(i, side, c) { return S.b.filter(function (b) { return b[side] === i; }).map(function () { return '<u>' + c + '</u>'; }).join(''); }
    return '<div class="pb-ln' + (S.no ? ' pb-no' : '') + (S.br ? ' pb-wrap' : '') + '">' + S.n.map(function (n, i) {
      var o = S.o[i];
      return br(i, 0, '(') + btn('n:' + i, 'pb-nb' + (n ? '' : ' pb-mt'), n ? S.q.v[n] : '', (n && !S.br ? '' : ' disabled') + ' aria-label="' + (n ? S.q.v[n] + ' แตะเพื่อเอาออก' : 'ช่องตัวเลข') + '"') + br(i, 1, ')') +
        (i < S.o.length ? btn('o:' + i, 'pb-s ' + (o ? k(o) : 'pb-mt'), o || '', (o ? '' : ' disabled') + ' aria-label="' + (o ? kit().NAME[o] + (S.br ? ' ใส่วงเล็บ' : ' แตะเพื่อเอาออก') : 'ช่องเครื่องหมาย') + '"') : '');
    }).join('') + '</div>';
  }
  function tray() {
    return '<div class="pb-tray"><div>' + S.q.tiles.map(function (t) { return btn('put:' + t, 'pb-nb', S.q.v[t], has(S.n, t) ? ' disabled' : ''); }).join('') +
      btn('wipe', 'pb-wipe', 'ล้าง', S.n.concat(S.o).some(Boolean) ? '' : ' disabled') + '</div><div>' +
      C.ops.split('').map(function (o) { return btn('put:' + o, 'pb-s ' + k(o), o, ' aria-label="' + kit().NAME[o] + '"'); }).join('') +
      (S.o.length > 1 ? btn('put:()', 'pb-s sv-k3', '( )', ' aria-pressed="' + S.br + '" aria-label="วงเล็บ"') : '') + '</div></div>';
  }
  function pad() {
    return '<div class="sv-pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(function (d) { return btn('key:' + d, '', d); }).join('') + btn('key:x', 'sv-x', '⌫', (S.num ? '' : ' disabled') + ' aria-label="ลบตัวสุดท้าย"') + '</div>';
  }
  function steps(t, v, out) { if (t.o) { steps(t.l, v, out); steps(t.r, v, out); out.push('<li>' + kit().val(t.l, v) + ' ' + t.o + ' ' + kit().val(t.r, v) + ' = <b>' + kit().val(t, v) + '</b></li>'); } return out; }
  function answer() { // เฉลย: ประโยคที่เด็กเรียงเองมาก่อน แล้วทำทีละขั้น และอีกแบบที่คิดได้
    var q = S.q, own = !S.mode && !S.told, t = own ? mine() : q.f, show = text(t, q.v, true), two = S.o.length > 1;
    var more = q.yes.filter(function (e) { return e.t !== show; })[0];
    return '<div class="pb-told"><p class="pb-sum">' + paint(show) + ' <em>= ' + q.ans + ' ' + q.unit + '</em></p>' + (own && !two ? '' : '<p>' + q.yes[0].why + '</p>') +
      (two ? '<ol>' + steps(q.f, q.v, []).join('') + '</ol>' : '') + (more ? '<p class="pb-or"><small>คิดแบบนี้ก็ได้</small> <b>' + paint(more.t) + '</b></p>' : '') + '</div>';
  }
  function ready() { return S.ph === 'done' || (S.mode ? S.num && !S.old : full() && !S.no); }
  function play() {
    var q = S.q, done = S.ph === 'done';
    return '<div class="sv pb-play' + (done ? ' pb-fin' : '') + '"><div class="sv-hud"><span class="u-pl">ข้อ <b>' + (S.i + 1) + '/' + C.round + '</b></span><span class="u-pl"><i>★</i> <b>' + S.stars.filter(Boolean).length + '</b></span>' + sw('u-btn sv-aid', 'ผู้ช่วย') + btn('set', 'u-btn', 'Level', ' aria-label="เลือก Level"') + '</div>' +
      '<div class="cs-tale"><p>' + q.s.replace(/(\d+) /g, '<b>$1</b>\u00a0').replace('เท่าๆ กัน', 'เท่าๆ\u00a0กัน') + ' <span class="cs-ask">' + q.k + '</span></p>' + (S.help || done ? kit().picture(q) : '') + '</div>' +
      (done ? answer() : S.mode ? '<div class="pb-ln pb-box"><span class="pb-ans' + (S.no ? ' pb-no' : '') + '">' + (S.num || '?') + '</span><span>' + q.unit + '</span></div>' : line()) +
      '<div class="sv-say sv-' + S.mood + '" role="status">' + face(S.mood) + '<p>' + S.msg + '</p>' + btn('say', 'u-hb', (window.UI ? window.UI.svg('sound') : ''), ' aria-label="อ่านให้ฟัง"') + '</div>' +
      (done ? '' : S.mode ? pad() : tray()) + window.GameSay.foot(btn('ok', 'u-btn u-p sv-go', done ? S.i + 1 < C.round ? 'ข้อถัดไป' : 'ดูผล' : 'ตรวจคำตอบ', ready() ? '' : ' disabled')) + '</div>';
  }
  function end() {
    var n = S.stars.filter(Boolean).length, N = C.round;
    return '<div class="u-pg u-narrow sv sv-end">' + face('yes') + '<h1>' + (n === N ? 'เก่งมาก ถูกหมดทุกข้อ' : 'ครบ ' + N + ' ข้อแล้ว') + '</h1><div class="sv-stars" role="img" aria-label="ได้ ' + n + ' ดาว จาก ' + N + '">' + S.stars.map(function (_, i) { return '<i style="--i:' + i + '"' + (i < n ? '' : ' class="sv-o"') + '>★</i>'; }).join('') + '</div><p>ได้ <b>' + n + '</b> ดาว จาก ' + N + ' ข้อ</p>' +
      (S.miss.length ? '<div class="sv-again"><b>ข้อที่น่าลองอีกครั้ง</b>' + S.miss.slice(0, 3).map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div>' : '') +
      '<div class="sv-two">' + btn('set', 'u-btn', 'เลือก Level') + btn('go', 'u-btn u-p', 'เล่นอีกครั้ง') + '</div></div>';
  }
  function draw() {
    var f = document.activeElement, a = f && f.getAttribute && f.getAttribute('data-pb'), at = S.scr + (S.scr === 'play' ? S.i + S.ph : '');
    env.render(S.scr === 'start' ? start() : S.scr === 'play' ? play() : end(), at === S.was); S.was = at;
    var app = document.getElementById('app'), b = a && app.querySelector('[data-pb="' + a + '"]');
    window.GameSay.bind(app, function () { if (S.scr === 'play') window.GameSay.tell(env, words()); });
    fit(app); if (b && !b.disabled) b.focus({ preventScroll: true });
  }
  function fit(app) { // ประโยคต้องอยู่บรรทัดเดียว ย่อจนพอดีกรอบ
    if (!app.querySelector('.pb-play')) return;
    kit().fitPic(app);
    [].forEach.call(app.querySelectorAll('.pb-ln,.pb-sum'), function (l) {
      l.style.fontSize = ''; var z = parseFloat(getComputedStyle(l).fontSize);
      while (z > 15 && l.scrollWidth > l.clientWidth) l.style.fontSize = --z + 'px';
    });
  }
  var DO = {
    go: begin, set: function () { S.scr = 'start'; }, ok: check, put: put, key: key,
    mode: function (v) { S.mode = KEEP.mode = Number(v); }, lv: function (v) { S.lv = KEEP.lv = Number(v); }, aid: function () { S.help = KEEP.help = !S.help; },
    sign: function (v) { // ต้องเหลืออย่างน้อยหนึ่งเครื่องหมาย
      var l = kit().picks(C, S.signs); if (has(l, v) && l.length === 1) return;
      S.signs = KEEP.signs = has(l, v) ? S.signs.filter(function (s) { return s !== v; }) : S.signs.concat(v);
    },
    n: function (i) { off(S.n, i); }, o: function (i) { if (S.br) wrap(Number(i)); else off(S.o, i); },
    wipe: function () { S.n = none(S.n.length); S.o = none(S.o.length); S.b = []; S.br = S.no = false; tell('เริ่มเรียงใหม่ได้เลย'); }
  };
  function act(a) {
    var p = a.split(':');
    if (p[0] === 'say') return window.GameSay.tell(env, words());
    var q = S.q, m = S.msg, ph = S.ph;
    DO[p[0]](p[1]); draw();
    if (S.scr !== 'play') window.GameSay.hush(); // อ่านเองหลังกด: ข้อใหม่กับเฉลยอ่านครบ นอกนั้นอ่านเฉพาะคำบอกที่เปลี่ยน
    else if (S.q !== q || S.ph !== ph) window.GameSay.auto(env, words());
    else if (S.msg !== m) window.GameSay.auto(env, S.msg);
  }
  function words() { // เสียง: เรื่องกับคำบอก ข้อที่จบแล้วอ่านเฉลยทุกบรรทัด
    if (S.ph !== 'done') return [S.q.s, S.q.k, S.msg];
    return [S.msg].concat(answer().replace(/<\/(p|li)>/g, '<br>').split('<br>'));
  }
  document.addEventListener('click', function (ev) {
    if (!env || !env.alive() || !ev.target.closest) return;
    var b = ev.target.closest('[data-pb]'); if (b && !b.disabled) act(b.getAttribute('data-pb'));
  });
  document.addEventListener('keydown', function (ev) { // แป้นพิมพ์จริงบนคอม (แบบหาคำตอบ)
    if (!env || !env.alive() || S.scr !== 'play' || !S.mode || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var t = ev.target, on = t.getAttribute && t.getAttribute('data-pb') || '';
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) && t.type !== 'checkbox') return;
    if (/^\d$/.test(ev.key)) act('key:' + ev.key);
    else if (ev.key === 'Backspace') act('key:x');
    else if (ev.key === 'Enter' && ready() && !/^(set|say|aid)$/.test(on) && !/^(A|SUMMARY)$/.test(t.tagName)) { ev.preventDefault(); act('ok'); }
  });

  var G = function (app, e) {
    if (!env) window.addEventListener('resize', function () { if (env.alive()) fit(document); });
    env = e; C = e.cfg;
    S = { scr: 'start', help: KEEP.help, lv: KEEP.lv, mode: KEEP.mode, signs: KEEP.signs.slice() };
    if (!kit().picks(C, S.signs).length) S.signs = [C.ops.charAt(0)];
    draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (e.alive()) fit(document); });
  };
  G.ui = true;
  // check-site.js: เล่นจริงทุกระดับ เครื่องหมายทุกแบบ ทั้ง 2 แบบเล่น เรียงแบบที่ถูกต้องผ่าน แบบที่ผิดต้องไม่ผ่าน
  function lay(t) { // วางต้นไม้ลงช่อง คืนช่วงที่ครอบ
    var at = S.n.indexOf(null), l, r; if (!t.o) { S.n[at] = t; return [at, at]; }
    l = lay(t.l); S.o[l[1]] = t.o; r = lay(t.r); if (r[1] - l[0] < S.n.length - 1) S.b.push([l[0], r[1]]); return [l[0], r[1]];
  }
  G.check = function (c) {
    var bad = [], list = String(c.ops || '').split(''), K = kit(), was = [C, S];
    if (!list.length || !c.stories) return ['from ต้องเป็นเกมที่มี ops และ stories'];
    if (!(c.round > 0) || !(c.tries > 0) || !(c.answers > 0)) return ['round tries และ answers ต้องมากกว่า 0'];
    function once(e) { return letters(e.f).sort().join('') === 'abcd'.slice(0, S.n.length); } // ใช้ตัวเลขทุกตัวตัวละครั้ง
    function clear() { S.n = none(S.n.length); S.o = none(S.o.length); S.b = []; }
    C = c;
    K.LV.forEach(function (l, lv) {
      for (var m = 1; m < 1 << list.length; m++) for (var mode = 0; mode < 2; mode++) {
        var signs = list.filter(function (_, i) { return m >> i & 1; });
        try {
          S = { lv: lv, mode: mode, signs: signs, help: true }; begin();
          while (S.scr === 'play') {
            var q = S.q;
            if (!q.unit || /[{}]|undefined|NaN/.test(play())) throw new Error('คำไม่ครบ ' + q.s);
            if (!(q.ans > 0) || q.ans > 9999 || q.ans % 1) throw new Error('คำตอบผิด ' + q.yes[0].t);
            if (mode) String(q.ans).split('').forEach(key);
            else {
              q.yes.filter(once).forEach(function (e) { clear(); lay(K.tree(e.f)); if (!same(mine(), q.f) || lack() || text(mine(), q.v, true) !== e.t) throw new Error('แบบที่ถูกไม่ผ่าน ' + e.f + ' ' + q.t.f); });
              q.no.filter(once).forEach(function (e) { clear(); lay(K.tree(e.f)); if (same(mine(), q.f)) throw new Error('แบบที่ผิดกลับผ่าน ' + e.f + ' ' + q.t.f); });
              clear(); lay(q.f);
            }
            check(); if (S.ph !== 'done' || !S.stars[S.i]) throw new Error('ตอบถูกแล้วไม่ผ่าน ' + q.yes[0].t);
            if (/[{}]|undefined|NaN/.test(play())) throw new Error('เฉลยไม่ครบ ' + q.s);
            check();
          }
          end();
        } catch (x) { bad.push(l[0] + ' ' + signs.join('') + ': ' + x.message); }
      }
    });
    C = was[0]; S = was[1];
    return bad;
  };
  (window.Games = window.Games || {}).problem = G;
})();
