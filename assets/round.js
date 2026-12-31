/* โครงกลางของเกมจับเวลาแบบรอบละ 5 ข้อ: หน้าเลือกแบบ/ระดับ → เล่น (ข้อ เวลา ผิด) → สรุป + Score Board
   อันดับทุกเกมที่ใช้โครงนี้: ผิดน้อยกว่าอยู่สูงกว่า ถ้าเท่ากันดูเวลา เวลานับขึ้นและหยุดเมื่อจบข้อ จนกว่าจะกด "ข้อถัดไป"
   ค่าของแต่ละระดับมาจาก data/games/<id>.json: levels.easy/mid/hard หรือ <แบบ>.levels.… เมื่อมีหลายแบบ ดู docs/content-spec.md หัวข้อ 3.1

   window.RoundGame(def) → ฟังก์ชันเกมสำหรับ window.Games.<id>
   def = { title, en, how, label ('เล่นแบบ'), modes: [{ id, name, icon }] (มีแบบเดียวไม่ต้องใส่), done ('ขายครบ 5 คนแล้ว'),
           make(R) → โจทย์ q (ต้องมี key กันโจทย์ซ้ำในรอบเดียวกัน), bad(q, R) → ข้อความเมื่อโจทย์ผิด (check-site.js ใช้),
           ask(q, R) → ข้อความหัวข้อและเสียงอ่าน, tell(q, R) → รายการเสียงอ่านตอนเริ่มข้อ (ไม่ใส่ = ask), more(q, R) → เสียงอ่านเพิ่มเมื่อกดปุ่มลำโพง,
           view(q, R) → html, tip(q, R) → ข้อความใต้ภาพเมื่อยังไม่ตอบ, btn(q, R) → ชื่อปุ่มตรวจ ('' = ไม่มีปุ่ม), check(q, R),
           act(ชื่อ, R, ปุ่ม) เมื่อกดของที่มี data-ra, bind(app, R) หลังวาดทุกครั้ง,
           intro บทสอนก่อนเลือกระดับ (ไม่ใส่ก็ได้) { label ชื่อปุ่ม, first(env) → true = เปิดเองครั้งแรก, open(env, R, cfg) วาดหน้าเอง ปุ่มที่มี data-rg="set" = ไปหน้าเลือกระดับ } }
   R = { q, L ค่าของระดับ, cfg ค่าของแบบ, mode, lock, tries (ผิดกี่ครั้งในขั้นนี้), num (เลขจากแป้น), pad() → html แป้นตัวเลข,
         f ค่าในช่องตอบหลายช่อง, at ช่องที่กำลังพิมพ์, box(ช่อง, ชื่อช่อง) → html ช่องตอบที่แตะเลือกได้, clear() ล้างทุกช่อง
         (ใช้คู่กับ def.fields(q, R) → รายชื่อช่องของขั้นนี้ และ def.opt = ช่องที่เว้นว่างได้), pad({ dot: true }) = แป้นที่มีจุดทศนิยม
         draw(), say(ข้อความ), right(ข้อความ) จบข้อ แล้วรอปุ่ม "ข้อถัดไป" (ข้อสุดท้าย "ดูผล"), step(ข้อความ) ผ่านไปขั้นต่อไปในข้อเดิม, wrong(ข้อความ) } */
(function () {
  'use strict';
  var N = 5, LV = [['easy', 'ง่าย'], ['mid', 'กลาง'], ['hard', 'ยาก']];
  var Rnd = window.Rnd = {
    n: function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
    of: function (l) { return l[Math.floor(Math.random() * l.length)]; },
    mix: function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Rnd.n(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; },
    draw: function (f, what) { for (var n = 0; n < 5000; n++) { var v = f(); if (v) return v; } throw new Error('สุ่มโจทย์ไม่ได้ ' + (what || '')); }, // สุ่มใหม่จนตรงเงื่อนไข
    th: function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); },
    gcd: function (a, b) { while (b) { var t = a % b; a = b; b = t; } return a; },
    fr: function (n, d, cls) { return '<span class="frac' + (cls ? ' ' + cls : '') + '"><span class="fn">' + n + '</span><span class="fd">' + d + '</span></span>'; }, // เศษส่วนแบบมีเส้นคั่น
    cells: function (cols, rows, on, name, cls) { // ตารางช่องเท่า ๆ กัน on(i) → ชื่อสีของช่องที่ i นับจากซ้ายไปขวา บนลงล่าง
      var u = 34, s = '', i;
      for (i = 0; i < cols * rows; i++) s += '<rect x="' + i % cols * u + '" y="' + Math.floor(i / cols) * u + '" width="' + u + '" height="' + u + '" class="' + (on(i) || 'fa-0') + '"/>';
      for (i = 1; i < cols; i++) s += '<path d="M' + i * u + ' 0V' + rows * u + '" class="fa-grid"/>';
      for (i = 1; i < rows; i++) s += '<path d="M0 ' + i * u + 'H' + cols * u + '" class="fa-grid"/>';
      return '<svg class="mg fa-bar ' + (cls || '') + '" viewBox="-2 -2 ' + (cols * u + 4) + ' ' + (rows * u + 4) + '" role="img" aria-label="' + name + '">' + s + '<rect x="0" y="0" width="' + cols * u + '" height="' + rows * u + '" class="fa-rim"/></svg>';
    },
    drag: function (svg, on) { // ลากบนภาพ SVG: on.down(x, y) → false = ไม่เริ่ม, on.move(x, y), on.up() พิกัดเป็นหน่วยของ viewBox
      var go = false;
      function at(e) { var m = svg.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; }
      svg.addEventListener('pointerdown', function (e) { if (e.button) return; var p = at(e); if (on.down(p[0], p[1], e) === false) return; e.preventDefault(); go = true; try { svg.setPointerCapture(e.pointerId); } catch (x) { /* */ } });
      svg.addEventListener('touchmove', function (e) { if (go) e.preventDefault(); }, { passive: false }); // ไม่ให้ Chrome นับเป็นการปัดหน้าจอ แล้วกลืนการแตะปุ่มครั้งถัดไป
      svg.addEventListener('pointermove', function (e) { if (go) { var p = at(e); on.move(p[0], p[1]); } });
      ['pointerup', 'pointercancel'].forEach(function (t) { svg.addEventListener(t, function () { if (go) { go = false; on.up(); } }); });
    }
  };
  window.RoundGame = function (def) {
    var modes = def.modes || [{ id: '', name: def.title }], env = null, UI, CFG = null, dot = false, FILL = 'เติมช่องที่ยังว่างก่อนนะ';
    var S = { m: 0, lv: 0, i: 0, miss: 0, at: 0, sum: 0, iv: 0, wait: false };
    var R = { q: null, lock: false, tries: 0, num: '', f: {}, at: '', msg: '', yes: false, S: S,
      box: function (id, name) {
        var v = R.f[id], on = !R.lock && R.at === id;
        return '<button type="button" class="rg-box' + (on ? ' rg-on' : '') + '" data-ra="f_' + id + '" aria-label="' + name + (v ? ' ' + v : ' ยังว่าง') + '" aria-pressed="' + on + '"' + (R.lock ? ' disabled' : '') + '>' + (v || '&nbsp;') + '</button>';
      },
      clear: function () { R.f = {}; R.at = ''; },
      draw: draw, say: function (l) { env.speak(window.GameSay.list([].concat(l))); }, pad: pad,
      right: function (m) {
        S.sum += window.GameBack.now() - S.at; S.at = 0; R.lock = S.wait = true; R.msg = m; R.yes = true; if (S.i + 1 === N) S.res = env.best(size(), N + S.miss, took()); UI.calm(); draw(); auto(m); // บันทึกทันที ไม่ต้องรอกด "ดูผล"
        UI.reach(document.querySelector('[data-rg="next"]'));
      },
      step: function (m) { R.tries = 0; R.num = ''; R.clear(); R.msg = m || ''; R.yes = !!m; draw(); auto([m].concat(tell())); },
      wrong: function (m) { S.miss++; R.tries++; R.msg = m; R.yes = false; draw(); auto(m); } };
    function auto(l) { if (window.GameSay.on()) R.say(l); }
    function set() { R.mode = modes[S.m].id; R.cfg = CFG[R.mode] || CFG; R.L = R.cfg.levels[LV[S.lv][0]]; }
    function size() { return S.m * 3 + S.lv + 1; }
    function stop() { clearInterval(S.iv); S.iv = 0; S.at = S.sum = 0; R.lock = S.wait = false; }
    function secs() { return (S.sum + (S.at ? window.GameBack.now() - S.at : 0)) / 1000; }
    function setup() {
      stop(); R.q = null; set();
      env.render('<div class="u-pg u-narrow"><h1>' + def.title + ' <span>' + def.en + '</span></h1><section class="u-card"><div class="u-form">' +
        (modes.length > 1 ? '<div class="u-fld">' + (def.label || 'เล่นแบบ') + '<div class="u-pick ' + (modes.length === 3 ? 'u-three' : 'u-p2') + '">' + modes.map(function (m, i) { return '<button type="button" data-rg="m' + i + '" aria-pressed="' + (i === S.m) + '"><b>' + (m.icon ? m.icon + ' ' : '') + m.name + '</b></button>'; }).join('') + '</div></div>' : '') +
        '<div class="u-fld">ระดับ<div class="u-pick u-three">' + LV.map(function (l, i) { return '<button type="button" data-rg="l' + i + '" aria-pressed="' + (i === S.lv) + '"><b>' + l[1] + '</b><small>' + env.esc(R.cfg.levels[l[0]].desc) + '</small></button>'; }).join('') + '</div></div>' +
        '<p class="u-mut" style="font-size:.9em">' + def.how + ' รอบละ ' + N + ' ข้อ เวลานับขึ้นไปเรื่อย ๆ ไม่มีหมดเวลา</p>' +
        '<button type="button" class="u-btn u-p u-wide" data-rg="go">เริ่มเล่น</button>' + (def.intro ? '<button type="button" class="u-btn u-wide" data-rg="intro">' + def.intro.label + '</button>' : '') + '</div></section>' +
        '<h2>Score Board <small>' + META.note + '</small></h2><div id="rgboard"></div></div>', true);
      env.board(size(), document.getElementById('rgboard'));
    }
    function intro() { stop(); R.q = null; set(); def.intro.open(env, R, CFG); }
    function start() {
      stop(); set(); S.i = 0; S.miss = 0; S.seen = []; R.q = null; next();
      S.iv = setInterval(function () { var t = document.getElementById('rgt'); if (!t || !env.alive()) return stop(); t.textContent = UI.clock(secs()); }, 250);
    }
    function make() { for (var n = 0, q; n < 30; n++) { q = def.make(R); if (S.seen.indexOf(q.key) < 0) break; } S.seen.push(q.key); return q; } // รอบเดียวกันไม่ถามซ้ำ
    function next() { R.q = make(); R.tries = 0; R.num = ''; R.clear(); R.msg = ''; R.yes = false; R.lock = false; S.at = window.GameBack.now(); draw(); top(); auto(tell()); }
    function go() { if (!S.wait) return; UI.calm(); if (S.i + 1 === N) return end(); S.wait = false; S.i++; next(); } // กด "ข้อถัดไป" หรือ "ดูผล"
    function top() { // ข้อใหม่ต้องเห็นโจทย์ก่อนเสมอ: จออยู่ที่เดิม เลื่อนขึ้นเฉพาะเมื่อโจทย์หลบอยู่ใต้เมนู และเลื่อนแค่พอเห็น
      var p = document.querySelector('.u-play .u-sa'), t = document.getElementById('top'); if (!p) return;
      var d = p.getBoundingClientRect().top - Math.max(0, t ? t.getBoundingClientRect().bottom : 0) - 8; if (d < 0) window.scrollBy(0, d);
    }
    function tell() { return def.tell ? def.tell(R.q, R) : [def.ask(R.q, R)]; }
    function fields() { return def.fields ? def.fields(R.q, R) : []; }
    function ok() { // มีช่องว่างอยู่ = พาไปช่องนั้นก่อน ไม่นับผิด
      if (R.lock || !R.q) return;
      var e = fields().filter(function (id) { return !R.f[id] && id !== def.opt; })[0];
      if (e) { R.at = e; R.msg = FILL; R.yes = false; return draw(); }
      def.check(R.q, R);
    }
    function draw() {
      var l = fields(); if (l.indexOf(R.at) < 0) R.at = l.filter(function (id) { return id !== def.opt; })[0] || '';
      var q = R.q, f = document.activeElement, k = f && f.getAttribute && f.getAttribute('data-ra'), btn = def.btn ? def.btn(q, R) : 'ตรวจคำตอบ';
      env.render('<div class="u-pg u-play"><div class="u-hd u-mh"><div class="u-pls"><span class="u-pl" style="--c:var(--pri)">ข้อ <b>' + (S.i + 1) + '/' + N + '</b></span><span class="u-pl" role="timer" style="--c:var(--ink)">เวลา <b id="rgt">' + UI.clock(secs()) + '</b></span><span class="u-pl" style="--c:var(--ink)">ผิด <b>' + S.miss + '</b></span></div>' +
        '<button type="button" class="u-btn" data-rg="set">เลือก Level</button></div>' +
        '<div class="u-lu"><h1 class="u-sa"><button type="button" class="u-hb" data-rg="say" aria-label="อ่านให้ฟัง">' + UI.svg('sound') + '</button><span>' + def.ask(q, R) + '</span></h1>' + def.view(q, R) +
        '<p class="u-sg' + (R.yes ? ' u-yes' : R.msg ? ' rg-no' : '') + '" role="status"><span>' + (R.msg || (def.tip ? def.tip(q, R) : '')) + '</span></p>' +
        (S.wait ? '<button type="button" class="u-btn u-p u-wide" data-rg="next">' + (S.i + 1 < N ? 'ข้อถัดไป' : 'ดูผล') + '</button>' : btn ? '<button type="button" class="u-btn u-p u-wide" data-rg="ok"' + (R.lock ? ' disabled' : '') + '>' + btn + '</button>' : '') + window.GameSay.box() + '</div></div>', true);
      var app = document.getElementById('app');
      window.GameSay.bind(app, function () { R.say(tell()); });
      if (def.bind) def.bind(app, R);
      if (k) { var b = app.querySelector('[data-ra="' + k + '"]'); if (b) b.focus({ preventScroll: true }); }
    }
    function pad(o) {
      dot = !!(o && o.dot);
      return '<div class="rg-kp">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].concat(dot ? ['.', 0, 'x'] : ['x', 0]).map(function (d) {
        return '<button type="button" data-ra="k' + d + '"' + (d === 'x' ? ' class="rg-x" aria-label="ลบ"' : d === '.' ? ' aria-label="จุดทศนิยม"' : '') + (R.lock ? ' disabled' : '') + '>' + (d === 'x' ? '⌫' : d) + '</button>';
      }).join('') + '</div>';
    }
    function key(d) {
      var many = def.fields, v = many ? R.f[R.at] || '' : R.num, max = many ? def.max || 4 : 4;
      if (many && !R.at) return;
      if (d === 'x') v = v.slice(0, -1); else if (d === '.') { if (v.indexOf('.') < 0) v = (v || '0') + '.'; } else v = (v === '0' ? '' : v) + d;
      if (v.length > max) v = v.slice(0, max);
      if (many) R.f[R.at] = v; else R.num = v;
      if (R.yes || R.msg === FILL) R.msg = '';
      draw();
    }
    function took() { return Math.max(1, Math.round(S.sum / 1000)); }
    function end() {
      var said = S.miss ? 'ผิด ' + S.miss + ' ครั้ง' : 'เก่งมาก ไม่ผิดเลย'; clearInterval(S.iv); S.iv = 0;
      UI.dlg('<h1 id="dlgt">' + def.done + '</h1><p>' + said + ' ใช้เวลา <b>' + UI.dur(took()) + '</b></p><p id="rgres"></p>' +
        '<div class="u-bs"><button type="button" class="u-btn" data-rg="set">ดู Score Board</button><button type="button" class="u-btn u-p" data-rg="go">เล่นอีกครั้ง</button></div>');
      auto([def.done, said]);
      S.res.then(function (m) { var p = document.getElementById('rgres'); if (p && m) p.textContent = m; });
    }
    document.addEventListener('click', function (e) {
      if (!env || !env.alive() || !e.target.closest) return;
      var c = e.target.closest('[data-ra]'), b = e.target.closest('[data-rg]'), a = b && b.getAttribute('data-rg');
      if (c) { if (!R.q || R.lock || c.disabled) return; a = c.getAttribute('data-ra'); if (/^f_/.test(a)) { R.at = a.slice(2); return draw(); } return /^k[\dx.]$/.test(a) ? key(a.charAt(1)) : def.act && def.act(a, R, c, e); }
      if (!a) return;
      if (a === 'ok') return ok();
      if (a === 'next') return go();
      if (a === 'say') return R.say(tell().concat(def.more ? def.more(R.q, R) : []));
      if (a === 'intro') return intro();
      if (a.charAt(0) === 'm') { S.m = Number(a.charAt(1)); setup(); }
      else if (a.charAt(0) === 'l') { S.lv = Number(a.charAt(1)); setup(); }
      else { UI.close(); return a === 'go' ? start() : setup(); }
      var f = document.querySelector('[data-rg="' + a + '"]'); if (f) f.focus({ preventScroll: true });
    });
    document.addEventListener('keydown', function (e) { // แป้นพิมพ์จริงบนคอม
      if (!env || !env.alive() || !R.q || R.lock || e.ctrlKey || e.metaKey || e.altKey || !document.querySelector('.rg-kp') || !document.getElementById('ov').hidden) return;
      if (/^\d$/.test(e.key) || dot && e.key === '.') { e.preventDefault(); key(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); key('x'); }
      else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('a,button:not([data-ra])'))) { e.preventDefault(); ok(); }
    });
    function miss(v) { return v <= N ? 'ไม่ผิดเลย' : 'ผิด ' + (v - N) + ' ครั้ง'; }
    var META = { note: 'ใครผิดน้อยกว่าอยู่อันดับสูงกว่า ถ้าเท่ากันดูเวลา',
      sizes: modes.reduce(function (o, m, j) { return o.concat(LV.map(function (l, i) { return [j * 3 + i + 1, m.name, l[1]]; })); }, []),
      cell: function (r) { return '<td class="u-r"><b>' + miss(r.v) + '</b></td><td class="u-r">' + window.UI.clock(r.t) + '</td>'; }, say: function (r) { return miss(r.v) + ' ใช้เวลา ' + window.UI.dur(r.t); } };
    var game = function (el, e) { env = e; UI = window.UI; CFG = e.cfg; if (def.intro && def.intro.first(e)) intro(); else setup(); };
    game.ui = true; game.board = META; game.test = R; game.def = def;
    game.kinds = modes.map(function (m) { return m.id; });
    game.sample = function (c, k, lv) { CFG = c; S.m = game.kinds.indexOf(k); S.lv = lv; set(); var q = def.make(R), b = def.bad && def.bad(q, R); if (b) throw new Error(b); return q; }; // check-site.js ลองสุ่มโจทย์
    return game;
  };
})();
