/* เครื่องเล่นเกมทีละขั้น ใช้ร่วมกันใน หารสั้น (hansan.js) ชั่งน้ำหนัก (weigh.js) ไม้บรรทัด (ruler.js) จัดกระเป๋า (pack.js)
   GameSay  = เสียงอ่านเอง (สวิตช์เดียวกับเกมบวก ลบ คูณ หารยาว จำในเครื่อง: arithAuto)
   StepGame = เมนูระดับ → รอบละ N ข้อ → ข้อหนึ่งมีหลายขั้น → ผิดครั้งแรกบอกใบ้ ผิดครั้งที่สองเฉลยแล้วไปต่อ */
(function () {
  'use strict';
  // ค่าของเกมจาก data/games/<id>.json: ค่ากลาง + ส่วนที่ทับเฉพาะชั้น (grades.p2 ใส่แค่ช่องที่ต่าง)
  window.GameCfg = function (d, grade) {
    function obj(x) { return x && typeof x === 'object' && !Array.isArray(x); }
    function merge(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = obj(o[k]) && obj(b[k]) ? merge(o[k], b[k]) : b[k]; return o; }
    return merge(d, (d.grades || {})[grade] || {});
  };
  var KEY = 'arithAuto';
  var UNITS = [[/ตร\./g, 'ตาราง'], [/π/g, 'พาย'], [/%/g, ' เปอร์เซ็นต์ '], [/กก\./g, 'กิโลกรัม'], [/ซม\./g, 'เซนติเมตร'], [/มม\./g, 'มิลลิเมตร'], [/มล\./g, 'มิลลิลิตร'], [/กม\./g, 'กิโลเมตร'], [/ม\.(?![ก-ฮ])/g, 'เมตร'], [/\s*=\s*\?/g, ' ได้เท่าไร'],
    [/\+/g, ' บวก '], [/−/g, ' ลบ '], [/×/g, ' คูณ '], [/÷/g, ' หาร '], [/=/g, ' เท่ากับ ']];
  var Say = window.GameSay = {
    on: function () { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } },
    set: function (v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { /* จำไม่ได้ก็เล่นต่อได้ */ } },
    // ข้อความบนจอ → ข้อความที่อ่านออกเสียง: ตัด tag กับ emoji เปลี่ยนหน่วยย่อและเครื่องหมายเป็นคำ
    text: function (t) {
      t = String(t).replace(/<span class="frac[^>]*><span class="fn">([^<]*)<\/span><span class="fd">([^<]*)<\/span><\/span>/g, ' เศษ $1 ส่วน $2 ').replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
      UNITS.forEach(function (u) { t = t.replace(u[0], u[1]); });
      return t.replace(/[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}\u{25A0}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F\u200D]/gu, '').replace(/[?()•]/g, ' ').replace(/\s+/g, ' ').trim();
    },
    list: function (l) { return l.filter(Boolean).map(Say.text).filter(Boolean); },
    box: function (t) { return '<label class="ar-auto"><input type="checkbox" data-auto' + (Say.on() ? ' checked' : '') + '> ' + (t || 'อ่านโจทย์ให้ฟังเอง') + '</label>'; },
    bind: function (app, again) { // again = อ่านขั้นที่ค้างอยู่ทันทีเมื่อเปิดเสียง
      var a = app.querySelector('[data-auto]');
      if (a) a.onchange = function () { Say.set(a.checked); if (a.checked) again(); else if (window.speechSynthesis) speechSynthesis.cancel(); };
    }
  };
  /* เสียงของ 5 เกมสมการ: อ่าน x กับวงเล็บออกเสียงด้วย แต่ละบรรทัดเป็นหนึ่งประโยค
     tell = อ่านเดี๋ยวนี้  auto = อ่านเองเมื่อเปิดสวิตช์ไว้  hush = เงียบ */
  Say.words = function (l) {
    var out = [];
    [].concat(l).filter(Boolean).forEach(function (t) { out = out.concat(String(t).split(/<br>/)); });
    return Say.list(out.map(function (t) {
      return t.replace(/<[^>]+>/g, '').replace(/\(\s*\)/g, 'วงเล็บ').replace(/\(/g, ' วงเล็บเปิด ').replace(/\)/g, ' วงเล็บปิด ').replace(/x/g, ' เอ็กซ์ ');
    }));
  };
  Say.tell = function (env, l) { env.speak(Say.words(l)); };
  Say.auto = function (env, l) { if (Say.on()) Say.tell(env, l); };
  Say.hush = function () { if (window.speechSynthesis) speechSynthesis.cancel(); };
  Say.foot = function (b) { return '<div class="sv-ft">' + b + Say.box('<span>อ่านให้<br>ฟังเอง</span>') + '</div>'; }; // ปุ่มหลักของข้อ กับสวิตช์เสียงข้าง ๆ

  /* def = { icon, title, intro, log, label, round, wide, note, tip,
             modes: [{ id, name, icon, levels: { easy: { name, desc, icon, make(ข้อที่, โจทย์ก่อนหน้า) } } }] }
     โจทย์ q = { key, head, steps: [...], view(step, st) → html ของภาพ, sum, more }
     ขั้น s = { text, btn }                        อธิบาย แล้วกดไปต่อ
            | { text, fields: [{ u, ans }], one }  พิมพ์ตัวเลข ช่องละหน่วย (one = เลขตัวเดียว กดแล้วตรวจเลย)
            | { text, choices: [{ v, h }], ans }  เลือก (กดที่ภาพที่มี data-ch ก็ได้)
            | { text, check() → true หรือคำใบ้, solve(), bind(app, api), btn }  ลากหรือวางเอง
                        check() คืน null + empty = ยังไม่ได้เลือกอะไร (ไม่นับผิด), tries = ผิดได้กี่ครั้งก่อนเฉลย (ปกติ 2)
            above: 1 = วางโจทย์ไว้เหนือภาพ
            ทุกแบบใส่ hint(ค่าที่ตอบ) ok why done() ได้ */
  window.StepGame = function (def) {
    var N = def.round || 5, live = null;
    var game = function (app, h) {
      var esc = h.esc, st = null;
      function modeOf(id) { return def.modes.filter(function (m) { return m.id === id; })[0]; }
      function lv() { return modeOf(st.mode).levels[st.level]; }
      function step() { return st.q.steps[st.si]; }

      function menu() {
        st = null;
        h.render('<h1>' + def.icon + ' ' + def.title + '</h1><p class="sub">' + def.intro + '</p>' + def.modes.map(function (m) {
          return (m.name ? '<h2>' + m.icon + ' ' + m.name + '</h2>' : '') + '<div class="grid">' + Object.keys(m.levels).map(function (k) {
            var L = m.levels[k];
            return '<button class="tile" data-go="' + m.id + ' ' + k + '"><span class="big">' + L.icon + '</span><span class="name">' + L.name + '</span><span class="meta">' + L.desc + '</span></button>';
          }).join('') + '</div>';
        }).join('') + (def.note ? '<p class="sub sg-note">' + def.note + '</p>' : ''));
        bindGo();
      }
      function bindGo() {
        app.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { var a = b.getAttribute('data-go').split(' '); round(a[0], a[1]); }; });
      }
      function round(mode, level) { st = { mode: mode, level: level, idx: 0, perfect: 0, seen: [] }; problem(); }
      function problem() {
        var q, n = 0;
        do { q = lv().make(st.idx, st.q); } while (st.seen.indexOf(q.key) >= 0 && ++n < 30); // ข้อไม่ซ้ำในรอบเดียวกัน
        st.seen.push(q.key); st.q = q; st.si = 0; st.miss = 0; st.good = st.hint = ''; enter(); draw();
      }
      function enter() { st.wrong = 0; st.fi = 0; st.vals = ((step() || {}).fields || []).map(function () { return ''; }); st.said = false; st.last = null; }

      function bar() {
        var many = def.modes.length > 1;
        return (many ? '<div class="lvls lvls3 sg-modes" role="group" aria-label="เปลี่ยนแบบ">' + def.modes.map(function (m) {
          return '<button class="lvl' + (st.mode === m.id ? ' on' : '') + '" data-go="' + m.id + ' ' + st.level + '">' + m.icon + ' ' + m.name + '</button>';
        }).join('') + '</div>' : '') + '<div class="lvls lvls3" role="group" aria-label="เปลี่ยนระดับ">' + Object.keys(modeOf(st.mode).levels).map(function (k) {
          var L = modeOf(st.mode).levels[k];
          return '<button class="lvl' + (st.level === k ? ' on' : '') + '" data-go="' + st.mode + ' ' + k + '">' + L.icon + ' ' + L.name + '<small>' + L.desc + '</small></button>';
        }).join('') + '</div>';
      }
      function top() { return '<div class="ar-top"><div class="qhead"><h1>' + def.icon + ' ' + esc(st.q.head) + '</h1><span>ข้อ ' + (st.idx + 1) + '/' + N + ' • ' + lv().name + '</span></div>' + bar() + '</div>'; }
      function frame(side, ask) {
        h.render(top() + (ask || '') + '<div class="ar-play' + (def.wide ? ' sg-wide' : '') + '"><div class="sg-scene">' + st.q.view(step(), st) + '</div><div class="ar-side">' + side + '</div></div>');
        bindGo();
      }

      function input(s) {
        if (s.choices) return '<div class="sg-ch">' + s.choices.map(function (c) { return '<button class="btn alt" data-ch="' + esc(c.v) + '">' + c.h + '</button>'; }).join('') + '</div>';
        if (!s.fields) return '<div class="actions"><button class="btn green" data-ok data-autofocus>' + (s.btn || 'ตกลง') + '</button></div>';
        var k = '';
        for (var i = 1; i <= 9; i++) k += '<button class="key" data-key="' + i + '">' + i + '</button>';
        return '<div class="sg-fs">' + s.fields.map(function (f, j) {
          return '<button class="sg-f' + (st.fi === j ? ' on' : '') + '" data-f="' + j + '" aria-label="ช่อง' + Say.text(f.u || 'คำตอบ') + '"><b>' + (st.vals[j] || '?') + '</b>' + (f.u ? ' ' + f.u : '') + '</button>';
        }).join('<span class="sg-and">กับ</span>') + '</div><div class="keypad">' + k + '<button class="key alt" data-back aria-label="ลบ">⌫</button><button class="key" data-key="0">0</button><button class="key green" data-enter>ตกลง</button></div>';
      }

      function draw() {
        var s = step();
        if (!s) return done();
        var ask = '<div class="ld-prompt"><button class="speak" data-speak title="อ่านให้ฟัง">🔊</button> ' + s.text + '</div>';
        frame((st.good ? '<div class="ar-good">✔ ' + st.good + '</div>' : '') +
          (s.above ? '' : ask) +
          (st.hint ? '<div class="ld-hint" role="status">' + st.hint + '</div>' : '') + input(s) + Say.box(), s.above ? ask : '');
        function all() { h.speak(Say.list([st.good, st.hint, s.text])); }
        app.querySelector('[data-speak]').onclick = all;
        Say.bind(app, all);
        app.querySelectorAll('[data-ch]').forEach(function (b) { b.onclick = function () { answer(b.getAttribute('data-ch')); }; });
        app.querySelectorAll('[data-key]').forEach(function (b) { b.onclick = function () { press(b.getAttribute('data-key')); }; });
        app.querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { st.fi = +b.getAttribute('data-f'); draw(); }; });
        var x = app.querySelector('[data-back]'); if (x) x.onclick = back;
        x = app.querySelector('[data-enter]'); if (x) x.onclick = submit;
        x = app.querySelector('[data-ok]'); if (x) x.onclick = function () { if (s.check) answer(); else next(s.ok || ''); };
        if (s.bind) { var mine = st; s.bind(app, { draw: function () { if (st === mine && step() === s) draw(); }, done: function () { if (st === mine && step() === s) next(s.ok || ''); }, say: function (t) { if (Say.on()) h.speak(Say.list([].concat(t))); } }); }
        if (!st.said) { st.said = true; if (Say.on()) all(); }
      }

      function press(k) {
        var s = step(); if (!s || !s.fields) return;
        if (st.vals[st.fi].length < 4) st.vals[st.fi] = (st.vals[st.fi] === '0' ? '' : st.vals[st.fi]) + k;
        if (s.one) return submit(); // ตอบเลขตัวเดียว ไม่ต้องกดตกลง
        draw();
      }
      function back() { st.vals[st.fi] = st.vals[st.fi].slice(0, -1); draw(); }
      function submit() {
        var s = step(); if (!s || !s.fields) return;
        var e = -1; st.vals.forEach(function (v, i) { if (e < 0 && v === '') e = i; });
        if (e >= 0) { if (st.vals.join('') !== '') { st.fi = e; draw(); } return; } // ยังกรอกไม่ครบ ไปช่องที่ว่าง
        answer(st.vals.map(Number));
      }

      function next(good) {
        var s = step(); if (s.done) s.done();
        st.good = good; st.hint = ''; st.si++; enter(); draw();
      }
      function answer(v) {
        var s = step(), r = s.check ? s.check() : s.fields ? s.fields.every(function (f, i) { return f.ans === v[i]; }) : String(s.ans) === String(v);
        if (r === true) return next(s.ok || '');
        if (r === null) { st.hint = s.empty; draw(); if (Say.on()) h.speak(Say.list([st.hint])); return; } // ยังไม่ได้เลือกอะไร ไม่นับว่าผิด
        st.miss++; st.wrong++; st.good = ''; st.last = v;
        if (st.wrong >= (s.tries || 2)) { // เฉลย แล้วไปขั้นต่อไป
          if (s.solve) s.solve();
          var a = s.fields ? 'คำตอบที่ถูกคือ <b>' + s.fields.map(function (f) { return f.ans + (f.u ? ' ' + f.u : ''); }).join(' ') + '</b>' : s.choices ? 'คำตอบที่ถูกคือ <b>' + s.choices.filter(function (c) { return String(c.v) === String(s.ans); })[0].h + '</b>' : '';
          if (s.done) s.done();
          st.si++; enter(); st.hint = [a, s.why].filter(Boolean).join(' ');
          return draw();
        }
        st.hint = 'ยังไม่ถูก ลองใหม่นะ ' + (typeof r === 'string' ? r : s.hint ? (typeof s.hint === 'function' ? s.hint(v) : s.hint) : '');
        if (s.fields) { // ช่องที่ถูกแล้วเก็บไว้ ให้แก้เฉพาะช่องที่ผิด
          var f0 = -1; s.fields.forEach(function (f, i) { if (f.ans !== v[i]) { st.vals[i] = ''; if (f0 < 0) f0 = i; } }); st.fi = f0;
        }
        st.said = true; draw();
        if (Say.on()) h.speak(Say.list([st.hint]));
      }

      function done() {
        var q = st.q, ok = st.miss === 0, last = st.idx === N - 1, msg = ok ? '⭐ เก่งมาก ไม่ผิดเลย!' : 'ทำเสร็จแล้ว ผิดไป ' + st.miss + ' ครั้ง ไม่เป็นไรนะ';
        if (ok) st.perfect++;
        frame((st.hint ? '<div class="ld-hint" role="status">' + st.hint + '</div>' : '') + '<div class="score"><div class="num sg-sum">' + q.sum + '</div>' + (q.more ? '<div>' + q.more + '</div>' : '') + '<div>' + msg + '</div></div>' +
          '<div class="actions"><button class="btn green" data-next data-autofocus>' + (last ? 'ดูผลรอบนี้ ▶' : 'ข้อถัดไป ▶') + '</button></div>');
        app.querySelector('[data-next]').onclick = function () { if (last) return result(); st.idx++; problem(); };
        if (Say.on()) h.speak(Say.list([st.hint, q.sum, ok ? 'เก่งมาก ไม่ผิดเลย' : 'ทำเสร็จแล้ว ไม่เป็นไรนะ']));
      }
      function result() {
        var p = st.perfect, stars = p >= N ? 3 : p >= N * 0.6 ? 2 : 1, M = modeOf(st.mode), nm = (M.name ? M.name + ' ' : '') + 'ระดับ' + lv().name;
        if (window.SiteLog) window.SiteLog({ time: new Date().toISOString(), kid: (window.SiteKid && window.SiteKid()) || '', grade: '-', period: '-',
          subject: 'เกม' + def.log + ' (' + (M.name ? M.name + ' ' : '') + lv().name + ')', kind: 'เกม', score: p, total: N, wrong: '', wrongText: 'ทำถูกโดยไม่ผิดเลย ' + p + ' ข้อ' });
        h.render('<div class="score"><div>' + def.title + ' ' + nm + '</div><div class="num">ไม่ผิดเลย ' + p + ' / ' + N + ' ข้อ</div><div class="stars">' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '</div>' + (def.tip ? '<div>' + def.tip + '</div>' : '') + '</div>' +
          '<div class="actions"><button class="btn green" data-again data-autofocus>🔁 เล่นอีกรอบ</button><button class="btn" data-menu>เปลี่ยนระดับ</button><a class="btn alt" href="#/">🏠 หน้าแรก</a></div>');
        var m = st.mode, l = st.level;
        app.querySelector('[data-again]').onclick = function () { round(m, l); };
        app.querySelector('[data-menu]').onclick = menu;
        if (Say.on()) h.speak(Say.list(['จบรอบแล้ว ทำถูกโดยไม่ผิดเลย ' + p + ' ข้อ จาก ' + N + ' ข้อ', def.tip]));
        st = null;
      }

      live = function (e) { // แป้นพิมพ์: ตัวเลข Backspace Enter
        if (!st || !app.querySelector('.sg-fs')) return;
        if (/^[0-9]$/.test(e.key)) press(e.key);
        else if (e.key === 'Backspace') back();
        else if (e.key === 'Enter' && st.vals.join('') !== '') submit();
        else return;
        e.preventDefault();
      };
      window.GameBack.menu = menu; menu();
    };
    game.label = def.title;
    game.def = def; // ให้ทดสอบได้
    game.keys = function (e) { if (live) live(e); };
    return game;
  };
  document.addEventListener('keydown', function (e) {
    var m = /^#\/game\/([a-z]+)/.exec(location.hash), g = m && window.Games && window.Games[m[1]];
    if (g && g.def && g.keys && !e.ctrlKey && !e.metaKey && !e.altKey) g.keys(e);
  });
})();
