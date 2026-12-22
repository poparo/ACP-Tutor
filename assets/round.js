/* โครงกลางของเกมจับเวลาแบบรอบละ 5 ข้อ: หน้าเลือกแบบ/ระดับ → เล่น (ข้อ เวลา ผิด) → สรุป + Score Board
   อันดับทุกเกมที่ใช้โครงนี้: ผิดน้อยกว่าอยู่สูงกว่า ถ้าเท่ากันดูเวลา เวลานับขึ้นและหยุดระหว่างรอข้อต่อไป
   ค่าของแต่ละระดับมาจาก data/games/<id>.json: levels.easy/mid/hard หรือ <แบบ>.levels.… เมื่อมีหลายแบบ ดู docs/content-spec.md หัวข้อ 3.1

   window.RoundGame(def) → ฟังก์ชันเกมสำหรับ window.Games.<id>
   def = { title, en, how, label ('เล่นแบบ'), modes: [{ id, name, icon }] (มีแบบเดียวไม่ต้องใส่), done ('ขายครบ 5 คนแล้ว'),
           make(R) → โจทย์ q (ต้องมี key กันโจทย์ซ้ำติดกัน), bad(q, R) → ข้อความเมื่อโจทย์ผิด (check-site.js ใช้),
           ask(q, R) → ข้อความหัวข้อและเสียงอ่าน, tell(q, R) → รายการเสียงอ่านตอนเริ่มข้อ (ไม่ใส่ = ask), more(q, R) → เสียงอ่านเพิ่มเมื่อกดปุ่มลำโพง,
           view(q, R) → html, tip(q, R) → ข้อความใต้ภาพเมื่อยังไม่ตอบ, btn(q, R) → ชื่อปุ่มตรวจ ('' = ไม่มีปุ่ม), check(q, R),
           act(ชื่อ, R, ปุ่ม) เมื่อกดของที่มี data-ra, bind(app, R) หลังวาดทุกครั้ง }
   R = { q, L ค่าของระดับ, cfg ค่าของแบบ, mode, lock, tries (ผิดกี่ครั้งในขั้นนี้), num (เลขจากแป้น), pad() → html แป้นตัวเลข,
         draw(), say(ข้อความ), right(ข้อความ, มิลลิวินาที) จบข้อ, step(ข้อความ) ผ่านไปขั้นต่อไปในข้อเดิม, wrong(ข้อความ) } */
(function () {
  'use strict';
  var N = 5, LV = [['easy', 'ง่าย'], ['mid', 'กลาง'], ['hard', 'ยาก']];
  var Rnd = window.Rnd = {
    n: function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
    of: function (l) { return l[Math.floor(Math.random() * l.length)]; },
    mix: function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Rnd.n(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; },
    draw: function (f, what) { for (var n = 0; n < 5000; n++) { var v = f(); if (v) return v; } throw new Error('สุ่มโจทย์ไม่ได้ ' + (what || '')); }, // สุ่มใหม่จนตรงเงื่อนไข
    th: function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  };
  window.RoundGame = function (def) {
    var modes = def.modes || [{ id: '', name: def.title }], env = null, UI, CFG = null;
    var S = { m: 0, lv: 0, i: 0, miss: 0, at: 0, sum: 0, iv: 0, t: 0 };
    var R = { q: null, lock: false, tries: 0, num: '', msg: '', yes: false, S: S,
      draw: draw, say: function (l) { env.speak(window.GameSay.list([].concat(l))); }, pad: pad,
      right: function (m, ms) {
        S.sum += Date.now() - S.at; S.at = 0; R.lock = true; R.msg = m; R.yes = true; draw(); auto(m);
        S.t = setTimeout(function () { if (!env.alive()) return stop(); if (++S.i < N) next(); else end(); }, ms || 1400);
      },
      step: function (m) { R.tries = 0; R.num = ''; R.msg = m || ''; R.yes = !!m; draw(); auto([m].concat(tell())); },
      wrong: function (m) { S.miss++; R.tries++; R.msg = m; R.yes = false; draw(); auto(m); } };
    function auto(l) { if (window.GameSay.on()) R.say(l); }
    function set() { R.mode = modes[S.m].id; R.cfg = CFG[R.mode] || CFG; R.L = R.cfg.levels[LV[S.lv][0]]; }
    function size() { return S.m * 3 + S.lv + 1; }
    function stop() { clearInterval(S.iv); clearTimeout(S.t); S.iv = S.t = 0; S.at = S.sum = 0; R.lock = false; }
    function secs() { return (S.sum + (S.at ? Date.now() - S.at : 0)) / 1000; }
    function setup() {
      stop(); R.q = null; set();
      env.render('<div class="u-pg u-narrow"><h1>' + def.title + ' <span>' + def.en + '</span></h1><section class="u-card"><div class="u-form">' +
        (modes.length > 1 ? '<div class="u-fld">' + (def.label || 'เล่นแบบ') + '<div class="u-pick u-p2">' + modes.map(function (m, i) { return '<button type="button" data-rg="m' + i + '" aria-pressed="' + (i === S.m) + '"><b>' + (m.icon ? m.icon + ' ' : '') + m.name + '</b></button>'; }).join('') + '</div></div>' : '') +
        '<div class="u-fld">ระดับ<div class="u-pick u-three">' + LV.map(function (l, i) { return '<button type="button" data-rg="l' + i + '" aria-pressed="' + (i === S.lv) + '"><b>' + l[1] + '</b><small>' + env.esc(R.cfg.levels[l[0]].desc) + '</small></button>'; }).join('') + '</div></div>' +
        '<p class="u-mut" style="font-size:.9em">' + def.how + ' รอบละ ' + N + ' ข้อ เวลานับขึ้นไปเรื่อย ๆ ไม่มีหมดเวลา</p>' +
        '<button type="button" class="u-btn u-p u-wide" data-rg="go">เริ่มเล่น</button></div></section>' +
        '<h2>Score Board <small>' + META.note + '</small></h2><div id="rgboard"></div></div>', true);
      env.board(size(), document.getElementById('rgboard'));
    }
    function start() {
      stop(); set(); S.i = 0; S.miss = 0; R.q = null; next();
      S.iv = setInterval(function () { var t = document.getElementById('rgt'); if (!t || !env.alive()) return stop(); t.textContent = UI.clock(secs()); }, 250);
    }
    function make() { var old = R.q && R.q.key; for (var n = 0, q; n < 20; n++) { q = def.make(R); if (q.key !== old) break; } return q; }
    function next() { R.q = make(); R.tries = 0; R.num = ''; R.msg = ''; R.yes = false; R.lock = false; S.at = Date.now(); draw(); top(); auto(tell()); }
    function top() { // ข้อใหม่ต้องเห็นโจทย์ก่อนเสมอ ไม่ให้หลบอยู่ใต้เมนูตอนจอเลื่อนลงมา
      var p = document.querySelector('.u-play .u-pls'), t = document.getElementById('top'); if (!p) return;
      var d = p.getBoundingClientRect().top - Math.max(0, t ? t.getBoundingClientRect().bottom : 0) - 8; if (d < 0) window.scrollBy(0, d);
    }
    function tell() { return def.tell ? def.tell(R.q, R) : [def.ask(R.q, R)]; }
    function draw() {
      var q = R.q, f = document.activeElement, k = f && f.getAttribute && f.getAttribute('data-ra'), btn = def.btn ? def.btn(q, R) : 'ตรวจคำตอบ';
      env.render('<div class="u-pg u-play"><div class="u-hd u-mh"><div class="u-pls"><span class="u-pl" style="--c:var(--pri)">ข้อ <b>' + (S.i + 1) + '/' + N + '</b></span><span class="u-pl" role="timer" style="--c:var(--ink)">เวลา <b id="rgt">' + UI.clock(secs()) + '</b></span><span class="u-pl" style="--c:var(--ink)">ผิด <b>' + S.miss + '</b></span></div>' +
        '<button type="button" class="u-btn" data-rg="set">เลือก Level</button></div>' +
        '<div class="u-lu"><h1 class="u-sa"><button type="button" class="u-hb" data-rg="say" aria-label="อ่านให้ฟัง">' + UI.svg('sound') + '</button><span>' + def.ask(q, R) + '</span></h1>' + def.view(q, R) +
        '<p class="u-sg' + (R.yes ? ' u-yes' : R.msg ? ' rg-no' : '') + '" role="status">' + (R.msg || (def.tip ? def.tip(q, R) : '')) + '</p>' +
        (btn ? '<button type="button" class="u-btn u-p u-wide" data-rg="ok"' + (R.lock ? ' disabled' : '') + '>' + btn + '</button>' : '') + window.GameSay.box() + '</div></div>', true);
      var app = document.getElementById('app');
      window.GameSay.bind(app, function () { R.say(tell()); });
      if (def.bind) def.bind(app, R);
      if (k) { var b = app.querySelector('[data-ra="' + k + '"]'); if (b) b.focus({ preventScroll: true }); }
    }
    function pad() {
      return '<div class="rg-kp">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0].map(function (d) {
        return '<button type="button" data-ra="k' + d + '"' + (d === 'x' ? ' class="rg-x" aria-label="ลบ"' : '') + (R.lock ? ' disabled' : '') + '>' + (d === 'x' ? '⌫' : d) + '</button>';
      }).join('') + '</div>';
    }
    function key(d) { R.num = d === 'x' ? R.num.slice(0, -1) : (R.num === '0' ? '' : R.num) + d; if (R.num.length > 4) R.num = R.num.slice(0, 4); R.msg = R.yes ? '' : R.msg; draw(); }
    function end() {
      var t = Math.max(1, Math.round(S.sum / 1000)), said = S.miss ? 'ผิด ' + S.miss + ' ครั้ง' : 'เก่งมาก ไม่ผิดเลย'; clearInterval(S.iv); S.iv = 0;
      UI.dlg('<h1 id="dlgt">' + def.done + '</h1><p>' + said + ' ใช้เวลา <b>' + UI.dur(t) + '</b></p><p id="rgres"></p>' +
        '<div class="u-bs"><button type="button" class="u-btn" data-rg="set">ดู Score Board</button><button type="button" class="u-btn u-p" data-rg="go">เล่นอีกครั้ง</button></div>');
      auto([def.done, said]);
      env.best(size(), N + S.miss, t).then(function (m) { var p = document.getElementById('rgres'); if (p && m) p.textContent = m; });
    }
    document.addEventListener('click', function (e) {
      if (!env || !env.alive() || !e.target.closest) return;
      var c = e.target.closest('[data-ra]'), b = e.target.closest('[data-rg]'), a = b && b.getAttribute('data-rg');
      if (c) { if (!R.q || R.lock || c.disabled) return; a = c.getAttribute('data-ra'); return /^k[\dx]$/.test(a) ? key(a.charAt(1)) : def.act && def.act(a, R, c, e); }
      if (!a) return;
      if (a === 'ok') { if (!R.lock && R.q) def.check(R.q, R); return; }
      if (a === 'say') return R.say(tell().concat(def.more ? def.more(R.q, R) : []));
      if (a.charAt(0) === 'm') { S.m = Number(a.charAt(1)); setup(); }
      else if (a.charAt(0) === 'l') { S.lv = Number(a.charAt(1)); setup(); }
      else { UI.close(); return a === 'go' ? start() : setup(); }
      var f = document.querySelector('[data-rg="' + a + '"]'); if (f) f.focus({ preventScroll: true });
    });
    document.addEventListener('keydown', function (e) { // แป้นพิมพ์จริงบนคอม
      if (!env || !env.alive() || !R.q || R.lock || e.ctrlKey || e.metaKey || e.altKey || !document.querySelector('.rg-kp') || !document.getElementById('ov').hidden) return;
      if (/^\d$/.test(e.key)) { e.preventDefault(); key(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); key('x'); }
      else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('a,button:not([data-ra])'))) { e.preventDefault(); def.check(R.q, R); }
    });
    function miss(v) { return v <= N ? 'ไม่ผิดเลย' : 'ผิด ' + (v - N) + ' ครั้ง'; }
    var META = { note: 'ใครผิดน้อยกว่าอยู่อันดับสูงกว่า ถ้าเท่ากันดูเวลา',
      sizes: modes.reduce(function (o, m, j) { return o.concat(LV.map(function (l, i) { return [j * 3 + i + 1, m.name, l[1]]; })); }, []),
      cell: function (r) { return '<td class="u-r"><b>' + miss(r.v) + '</b></td><td class="u-r">' + window.UI.clock(r.t) + '</td>'; }, say: function (r) { return miss(r.v) + ' ใช้เวลา ' + window.UI.dur(r.t); } };
    var game = function (el, e) { env = e; UI = window.UI; CFG = e.cfg; setup(); };
    game.ui = true; game.board = META; game.test = R; game.def = def;
    game.kinds = modes.map(function (m) { return m.id; });
    game.sample = function (c, k, lv) { CFG = c; S.m = game.kinds.indexOf(k); S.lv = lv; set(); var q = def.make(R), b = def.bad && def.bad(q, R); if (b) throw new Error(b); return q; }; // check-site.js ลองสุ่มโจทย์
    return game;
  };
})();
