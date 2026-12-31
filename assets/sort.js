// เกมเรียงลำดับ Line Up: ลากการ์ด 3–4 ใบเรียงตามน้ำหนักหรือส่วนสูง ตามทิศที่โจทย์สั่ง รอบละ 5 ข้อ จับเวลาแบบนับขึ้น มี Score Board
// อันดับ: ตรวจน้อยครั้งกว่า (ผิดน้อยกว่า) อยู่สูงกว่า ถ้าเท่ากันดูเวลา เด็กจะได้คิดก่อนกด ไม่เดาแข่งกับเวลา
// ค่าของแต่ละระดับ (ของ ตัวละคร ช่วงเลข หน่วย) อ่านจาก data/games/sort.json ปรับแยกตามชั้นได้ ดู docs/content-spec.md หัวข้อ 3.1
// env (จาก app.js) = { cfg, esc, speak, render(html, keep), alive(), best(size, ตรวจกี่ครั้ง, วินาที) → Promise<ข้อความ>, board(size, el) }
(function () {
  'use strict';
  var N = 5, UI = window.UI, env = null, S = { k: 'w', lv: 0, at: 0, sum: 0, iv: 0, q: null, i: 0, tries: 0, sel: -1, msg: '', bad: [], lock: false };
  var KIND = { w: { name: 'น้ำหนัก', lo: 'เบาที่สุด', hi: 'หนักที่สุด', more: 'หนักกว่า' }, h: { name: 'ส่วนสูง', lo: 'เตี้ยที่สุด', hi: 'สูงที่สุด', more: 'สูงกว่า' } };
  var LV = [['easy', 'ง่าย'], ['mid', 'กลาง'], ['hard', 'ยาก']], CFG = null;
  function cfg(k) { return k === 'w' ? CFG.weight : CFG.height; }
  function L() { return cfg(S.k).levels[LV[S.lv][0]]; }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function size() { return (S.k === 'w' ? 1 : 4) + S.lv; } // 1–3 น้ำหนัก 4–6 ส่วนสูง
  function th(n) { return n >= 1000 ? Math.floor(n / 1000) + ',' + ('00' + n % 1000).slice(-3) : String(n); }
  function kk(g) { var k = Math.floor(g / 1000), h = g % 1000 / 100; return [k ? k + ' กก.' : '', h ? h + ' ขีด' : ''].filter(Boolean).join(' '); }

  /* ---------- โจทย์: { up, list: [{ e | kid, n, v, t ป้าย, base ค่าหน่วยเดียวกัน }] } ---------- */
  function sorted(l, up) { return l.every(function (x, i) { return !i || (up ? l[i - 1].v < x.v : l[i - 1].v > x.v); }); }
  function draws(f) { // สุ่มใหม่จนได้ค่าที่ไม่ซ้ำกันและตรงเงื่อนไขของระดับ (check-site.js ลองสุ่มทุกชั้นทุกระดับก่อนขึ้นเว็บ)
    for (var n = 0; n < 5000; n++) { var v = f(); if (v && v.every(function (x, i) { return v.indexOf(x) === i; })) return v; }
    throw new Error('data/games/sort.json: สุ่มโจทย์ไม่ได้ ' + S.k + ' ' + LV[S.lv][0]);
  }
  function units(n) { var l = L().labels, u = l.slice(); while (u.length < n) u.push(l[rnd(0, l.length - 1)]); return mix(u.slice(0, Math.max(n, l.length))).slice(0, n); }
  function mixed() { return L().labels.length > 1; }
  function weight() { // sameKg = กี่อย่างที่เลข กก. เท่ากัน ต้องดูขีด
    var o = L(), st = o.step, f, k, u = units(o.count), v = draws(function () {
      f = mix(cfg('w').items[o.items]).slice(0, o.count); k = 0;
      var l = f.map(function (x, i) {
        var a = Math.max(o.min || 0, x.min), b = Math.min(o.max || x.max, x.max), g = rnd(Math.ceil(a / st), Math.floor(b / st)) * st;
        if (i && i < (o.sameKg || 0)) g = k + g % 1000; else if (!i) k = g - g % 1000;
        return g < a || g > b || st < 1000 && g % 1000 === 0 ? -1 : g;
      });
      if (l.indexOf(-1) >= 0) return null;
      if (mixed() && o.min < 1000 && o.max > 1000 && !(l.some(function (x) { return x < 1000; }) && l.some(function (x) { return x > 1000; }))) return null;
      return l;
    });
    return v.map(function (g, i) { return { e: f[i].icon, n: f[i].name, v: g, t: u[i] === 'g' ? th(g) + ' กรัม' : u[i] === 'khit' ? g / 100 + ' ขีด' : kk(g), base: th(g) + ' กรัม' }; });
  }
  function tall() { // near = 2 คนแรกห่างกันไม่เกินกี่ ซม. · trap = มีคู่หลอก เช่น 1 เมตร 8 ซม. กับ 180 ซม. · hide = ซ่อนรูปตัวจนกว่าจะเรียงถูก
    var o = L(), ks = mix(cfg('h').kids).slice(0, o.count), u = units(o.count), v = draws(function () {
      var c = rnd(Math.ceil(o.min / o.step), Math.floor(o.max / o.step)) * o.step;
      return ks.map(function (x, i) {
        if (o.trap && i < 2) return i ? Math.min(o.max, 100 + (c % 10) * 10 + rnd(0, 5)) : (c = 101 + c % 9);
        if (o.near && i === 1) return Math.max(o.min, Math.min(o.max, c + rnd(-o.near, o.near)));
        return i ? rnd(Math.ceil(o.min / o.step), Math.floor(o.max / o.step)) * o.step : c;
      });
    });
    return v.map(function (x, i) { return { kid: ks[i], n: ks[i].name, v: x, t: x > 100 && (u[i] === 'm+cm' || o.trap && !i) ? '1 เมตร ' + (x - 100) + ' ซม.' : x + ' ซม.', base: x + ' ซม.' }; });
  }
  function make() {
    var up = S.up0 === (S.i % 2 === 0), l = S.k === 'w' ? weight() : tall(), o;
    do { o = mix(l); } while (sorted(o, up)); // ไม่ให้เรียงถูกมาตั้งแต่แรก
    return { up: up, list: o };
  }

  /* ---------- หน้าเลือก ---------- */
  function stop() { clearInterval(S.iv); S.iv = 0; S.at = S.sum = 0; S.lock = false; }
  function secs() { return (S.sum + (S.at ? window.GameBack.now() - S.at : 0)) / 1000; }
  function setup() {
    stop(); S.q = null;
    env.render('<div class="u-pg u-narrow"><h1>เรียงลำดับ <span>Line Up</span></h1><section class="u-card"><div class="u-form">' +
      '<div class="u-fld">เรียงตาม<div class="u-pick u-p2">' + ['w', 'h'].map(function (k) { return '<button type="button" data-so="k' + k + '" aria-pressed="' + (k === S.k) + '"><b>' + (k === 'w' ? '⚖️ ' : '🧍 ') + KIND[k].name + '</b></button>'; }).join('') + '</div></div>' +
      '<div class="u-fld">ระดับ<div class="u-pick u-three">' + LV.map(function (l, i) { return '<button type="button" data-so="l' + i + '" aria-pressed="' + (i === S.lv) + '"><b>' + l[1] + '</b><small>' + env.esc(cfg(S.k).levels[l[0]].desc) + '</small></button>'; }).join('') + '</div></div>' +
      '<p class="u-mut" style="font-size:.9em">ลากการ์ดมาเรียงตามที่โจทย์บอก แล้วกดตรวจคำตอบ รอบละ ' + N + ' ข้อ เวลานับขึ้นไปเรื่อย ๆ ไม่มีหมดเวลา</p>' +
      '<button type="button" class="u-btn u-p u-wide" data-so="go">เริ่มเล่น</button></div></section>' +
      '<h2>Score Board <small>' + META.note + '</small></h2><div id="soboard"></div></div>', true);
    env.board(size(), document.getElementById('soboard'));
  }

  /* ---------- เล่น ---------- */
  function start() {
    stop(); S.i = 0; S.tries = 0; S.up0 = Math.random() < .5; next();
    S.iv = setInterval(function () { var t = document.getElementById('sot'); if (!t || !env.alive()) return stop(); t.textContent = UI.clock(secs()); }, 250);
  }
  function next() { S.q = make(); S.sel = -1; S.wrong = 0; S.msg = ''; S.bad = []; S.lock = false; S.at = window.GameBack.now(); draw(); if (window.GameSay.on()) say(ask()); }
  function ends() { var K = KIND[S.k]; return S.q.up ? [K.lo, K.hi] : [K.hi, K.lo]; }
  function ask() { var e = ends(); return 'เรียงจาก ' + e[0] + ' ไป ' + e[1]; }
  function say(l) { env.speak(window.GameSay.list([].concat(l))); }
  function face(x) {
    if (!x.kid) return '<span class="u-se">' + x.e + '</span>';
    var A = window.KidArt, s = '';
    if (L().hide && !S.lock) return '<svg class="u-sk" viewBox="0 60 130 386" aria-hidden="true"><rect y="60" width="130" height="386" fill="#EAF6FF"/><text x="65" y="170" font-size="64" font-weight="700" fill="#7FB3D5" text-anchor="middle">?</text>' +
      '<svg x="5" y="200" width="120" height="120" style="width:120px;height:120px;fill:#000;stroke:none" viewBox="15 ' + (A.yOf(120) - 8) + ' 100 100">' + A.svg(x.kid, 120, 65, 0) + '</svg></svg>'; // เห็นแค่หน้า ต้องเทียบจากตัวเลข ตอบถูกแล้วค่อยเห็นตัวจริง
    for (var c = 0; c <= 150; c += 10) s += '<path d="M0 ' + A.yOf(c) + 'h130" stroke="#B9D7EA" stroke-width="' + (c % 50 ? 1 : 2.5) + '"/>';
    return '<svg class="u-sk" viewBox="0 60 130 386" aria-hidden="true"><rect y="60" width="130" height="386" fill="#EAF6FF"/>' + s + '<rect y="440" width="130" height="8" fill="#C9A36B"/>' + A.svg(x.kid, x.v, 65, 0) + '</svg>';
  }
  function draw(focus) {
    var e = ends(), q = S.q;
    env.render('<div class="u-pg u-play"><div class="u-hd u-mh"><div class="u-pls"><span class="u-pl" style="--c:var(--pri)">ข้อ <b>' + (S.i + 1) + '/' + N + '</b></span><span class="u-pl" role="timer" style="--c:var(--ink)">เวลา <b id="sot">' + UI.clock(secs()) + '</b></span><span class="u-pl" style="--c:var(--ink)">ผิด <b>' + (S.tries - S.i - (S.lock ? 1 : 0)) + '</b></span></div>' +
      '<button type="button" class="u-btn" data-so="set">เลือก Level</button></div>' +
      '<div class="u-lu"><h1 class="u-sa"><button type="button" class="u-hb" data-so="say" aria-label="อ่านให้ฟัง">' + UI.svg('sound') + '</button><span>เรียงจาก <b>' + e[0] + '</b> ไป <b>' + e[1] + '</b></span></h1>' +
      '<div class="u-sn"><span>' + e[0] + '</span><i></i><span>' + e[1] + '</span></div>' +
      '<div class="u-so" style="--n:' + q.list.length + '">' + q.list.map(function (x, i) {
        return '<button type="button" class="u-lc' + (S.lock ? ' u-ok' : S.sel === i ? ' u-on' : S.bad.indexOf(i) >= 0 ? ' u-no' : '') + '" data-sc="' + i + '" aria-label="ที่ ' + (i + 1) + ' ' + x.n + ' ' + x.t + '"' + (S.lock ? ' disabled' : '') + '>' + face(x) + '<span class="u-sm2">' + x.n + '</span><b>' + x.t.replace(/ (กก\.|ขีด|กรัม|ซม\.|เมตร)/g, '\u00a0$1') + '</b></button>';
      }).join('') + '</div><p class="u-sg' + (S.lock ? ' u-yes' : '') + '" role="status">' + (S.msg || 'ลากการ์ดไปวางที่ใหม่ หรือกดทีละ 2 ใบเพื่อสลับกัน') + '</p>' +
      '<button type="button" class="u-btn u-p u-wide" data-so="' + (S.lock ? 'next">' + (S.i + 1 < N ? 'ข้อถัดไป' : 'ดูผล') : 'ok">ตรวจคำตอบ') + '</button>' + window.GameSay.box() + '</div></div>', true);
    var app = document.getElementById('app');
    window.GameSay.bind(app, function () { say(ask()); });
    if (!S.lock) app.querySelectorAll('[data-sc]').forEach(function (b, i) { b.onpointerdown = function (ev) { grab(ev, b, i); }; });
    if (focus != null) { var f = app.querySelector('[data-sc="' + focus + '"]'); if (f) f.focus({ preventScroll: true }); }
  }
  // ลาก: การ์ดใบอื่นขยับหลบให้เห็นว่าจะลงตรงไหน
  function grab(ev, b, i) {
    if (ev.button || S.drag) return;
    ev.preventDefault();
    var all = [].slice.call(b.parentNode.children), box = all.map(function (x) { return x.getBoundingClientRect(); }), w = all.length > 1 ? box[1].left - box[0].left : 0, x0 = ev.clientX, y0 = ev.clientY, to = i, far = false;
    S.drag = true;
    try { b.setPointerCapture(ev.pointerId); } catch (err) { /* ลากต่อได้ตราบที่นิ้วอยู่บนการ์ด */ }
    b.onpointermove = function (m) {
      var dx = m.clientX - x0, dy = m.clientY - y0;
      if (!far && Math.abs(dx) + Math.abs(dy) < 8) return;
      far = true; b.classList.add('u-dg'); b.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      to = Math.max(0, Math.min(all.length - 1, i + Math.round(dx / (w || 1))));
      all.forEach(function (x, j) { if (j !== i) x.style.transform = j > i && j <= to ? 'translateX(' + -w + 'px)' : j < i && j >= to ? 'translateX(' + w + 'px)' : ''; });
    };
    function end(ok) {
      b.onpointermove = b.onpointerup = b.onpointercancel = null; S.drag = false;
      if (!env.alive() || S.lock) return;
      if (!far) return ok ? tap(i) : null;
      if (ok && to !== i) { S.q.list.splice(to, 0, S.q.list.splice(i, 1)[0]); S.bad = []; }
      S.sel = -1; draw();
    }
    b.onpointerup = function () { end(true); };
    b.onpointercancel = function () { end(false); };
  }
  function tap(i) { // กดใบแรก แล้วกดใบที่สอง = สลับที่
    var l = S.q.list, a = S.sel;
    if (a < 0) S.sel = i; else { S.sel = -1; if (a !== i) { var t = l[a]; l[a] = l[i]; l[i] = t; S.bad = []; } }
    draw(i);
  }
  function check() {
    if (S.lock || !S.q) return;
    var q = S.q, l = q.list, K = KIND[S.k], j = -1; S.tries++; S.sel = -1;
    if (sorted(l, q.up)) {
      S.sum += window.GameBack.now() - S.at; S.at = 0; S.lock = true; S.bad = []; S.msg = 'ถูกต้อง!'; if (S.i + 1 === N) S.res = env.best(size(), S.tries, took()); UI.calm(); draw(); UI.reach(document.querySelector('[data-so="next"]')); // หยุดเวลา แล้วรอกด "ข้อถัดไป"
      if (window.GameSay.on()) say('ถูกต้อง');
      return;
    }
    l.forEach(function (x, i) { if (j < 0 && i && (q.up ? l[i - 1].v > x.v : l[i - 1].v < x.v)) j = i; });
    var a = l[j - 1], b = l[j], big = a.v > b.v ? a : b, small = big === a ? b : a; S.wrong++; S.bad = [j - 1, j];
    if (S.wrong === 1) S.msg = 'ยังไม่ถูก ดู 2 ใบนี้อีกที ' + (mixed() ? (S.k === 'w' ? 'เปลี่ยนเป็นกรัมก่อน 1 กก. = 1,000 กรัม 1 ขีด = 100 กรัม' : 'เปลี่ยนเป็นเซนติเมตรก่อน 1 เมตร = 100 ซม.') : L().labels[0] === 'kg+khit' ? 'ดู กก. ก่อน ถ้าเท่ากันค่อยดูขีด' : 'เลขไหนมากกว่า ' + K.more);
    else S.msg = big.n + K.more + small.n + (mixed() ? ' เพราะ ' + big.base + ' มากกว่า ' + small.base : '') + ' ' + big.n + 'ต้องอยู่ทาง' + (q.up ? 'ขวา' : 'ซ้าย') + 'ของ' + small.n;
    draw(); if (window.GameSay.on()) say(S.msg);
  }
  function took() { return Math.max(1, Math.round(S.sum / 1000)); }
  function end() {
    var miss = S.tries - N; clearInterval(S.iv); S.iv = 0;
    UI.dlg('<h1 id="dlgt">เรียงครบ ' + N + ' ข้อแล้ว</h1><p>' + (miss ? 'ผิด ' + miss + ' ครั้ง' : 'เก่งมาก ไม่ผิดเลย') + ' ใช้เวลา <b>' + UI.dur(took()) + '</b></p><p id="sores"></p>' +
      '<div class="u-bs"><button type="button" class="u-btn" data-so="set">ดู Score Board</button><button type="button" class="u-btn u-p" data-so="go">เล่นอีกครั้ง</button></div>');
    if (window.GameSay.on()) say('เรียงครบแล้ว ' + (miss ? 'ผิด ' + miss + ' ครั้ง' : 'เก่งมาก ไม่ผิดเลย'));
    S.res.then(function (m) { var p = document.getElementById('sores'); if (p && m) p.textContent = m; });
  }
  document.addEventListener('click', function (e) {
    if (!env || !env.alive() || !e.target.closest) return;
    var c = e.target.closest('[data-sc]'), b = e.target.closest('[data-so]'), a = b && b.getAttribute('data-so');
    if (c) { if (e.detail === 0 && !S.lock && !c.disabled) tap(Number(c.getAttribute('data-sc'))); return; } // กดด้วยแป้นพิมพ์
    if (!a) return;
    if (a === 'ok') return check();
    if (a === 'next') { UI.calm(); if (S.i + 1 === N) return end(); S.i++; return next(); }
    if (a === 'say') return say([ask()].concat(S.q.list.map(function (x) { return x.n + ' ' + x.t; })));
    if (a.charAt(0) === 'k') { S.k = a.charAt(1); setup(); }
    else if (a.charAt(0) === 'l') { S.lv = Number(a.charAt(1)); setup(); }
    else { UI.close(); return a === 'go' ? start() : setup(); }
    var f = document.querySelector('[data-so="' + a + '"]'); if (f) f.focus({ preventScroll: true });
  });
  function miss(v) { return v <= N ? 'ไม่ผิดเลย' : 'ผิด ' + (v - N) + ' ครั้ง'; }
  var META = { note: 'ใครผิดน้อยกว่าอยู่อันดับสูงกว่า ถ้าเท่ากันดูเวลา', sizes: ['w', 'h'].reduce(function (o, k, j) { return o.concat(LV.map(function (l, i) { return [j * 3 + i + 1, 'เรียง' + KIND[k].name, l[1]]; })); }, []),
    cell: function (r) { return '<td class="u-r"><b>' + miss(r.v) + '</b></td><td class="u-r">' + UI.clock(r.t) + '</td>'; }, say: function (r) { return miss(r.v) + ' ใช้เวลา ' + UI.dur(r.t); } };
  window.Games = window.Games || {};
  window.Games.sort = function (el, e) { env = e; CFG = e.cfg; S.drag = false; setup(); };
  window.Games.sort.ui = true;
  window.Games.sort.board = META; // app.js ใช้วาด Score Board
  window.Games.sort.test = S; // ให้ทดสอบได้
  window.Games.sort.sample = function (c, k, lv) { CFG = c; S.k = k; S.lv = lv; S.i = 0; S.up0 = true; return make().list; }; // check-site.js ลองสุ่มโจทย์
})();
