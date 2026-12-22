// เกมจัดแถว Line Up: ลากการ์ด 3–4 ใบเรียงตามน้ำหนักหรือส่วนสูง ตามทิศที่โจทย์สั่ง รอบละ 5 ข้อ จับเวลาแบบนับขึ้น มี Score Board
// อันดับ: ตรวจน้อยครั้งกว่า (ผิดน้อยกว่า) อยู่สูงกว่า ถ้าเท่ากันดูเวลา เด็กจะได้คิดก่อนกด ไม่เดาแข่งกับเวลา
// env (จาก app.js) = { esc, speak, render(html, keep), alive(), best(size, ตรวจกี่ครั้ง, วินาที) → Promise<ข้อความ>, board(size, el) }
(function () {
  'use strict';
  var N = 5, UI = window.UI, env = null, S = { k: 'w', lv: 0, at: 0, sum: 0, iv: 0, t: 0, q: null, i: 0, tries: 0, sel: -1, msg: '', bad: [], lock: false };
  var KIND = { w: { name: 'น้ำหนัก', lo: 'เบาที่สุด', hi: 'หนักที่สุด', more: 'หนักกว่า' }, h: { name: 'ส่วนสูง', lo: 'เตี้ยที่สุด', hi: 'สูงที่สุด', more: 'สูงกว่า' } };
  var LV = { w: [['ง่าย', '3 ตัว กิโลกรัม'], ['กลาง', '4 อย่าง กก. กับขีด'], ['ยาก', '4 อย่าง คนละหน่วย']], h: [['ง่าย', '3 คน เลขลงตัว'], ['กลาง', '4 คน เลขใกล้กัน'], ['ยาก', '4 คน เมตรกับ ซม.']] };
  // น้ำหนัก (กก.) ใกล้เคียงของจริง
  var ANIM = [['🐰', 'กระต่าย', 2, 5], ['🐱', 'แมว', 3, 7], ['🦊', 'จิ้งจอก', 5, 10], ['🐒', 'ลิง', 6, 14], ['🐧', 'เพนกวิน', 8, 20], ['🐶', 'หมา', 8, 30], ['🐐', 'แพะ', 20, 45], ['🐑', 'แกะ', 30, 60], ['🐷', 'หมู', 50, 95]];
  var FOOD = [['🍉', 'แตงโม'], ['🍍', 'สับปะรด'], ['🎃', 'ฟักทอง'], ['🥥', 'มะพร้าว'], ['🐟', 'ปลา'], ['🍇', 'องุ่น'], ['🥬', 'ผักกาด'], ['🍞', 'ขนมปัง']];
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function size() { return (S.k === 'w' ? 1 : 4) + S.lv; } // 1–3 น้ำหนัก 4–6 ส่วนสูง
  function th(n) { return n >= 1000 ? Math.floor(n / 1000) + ',' + ('00' + n % 1000).slice(-3) : String(n); }
  function kk(g) { var k = Math.floor(g / 1000), h = g % 1000 / 100; return [k ? k + ' กก.' : '', h ? h + ' ขีด' : ''].filter(Boolean).join(' '); }

  /* ---------- โจทย์: { up, list: [{ e | kid, n, v, t ป้าย, base ค่าหน่วยเดียวกัน }] } ---------- */
  function uniq(n, f) { var o = []; while (o.length < n) { var v = f(o.length); if (o.indexOf(v) < 0) o.push(v); } return o; }
  function sorted(l, up) { return l.every(function (x, i) { return !i || (up ? l[i - 1].v < x.v : l[i - 1].v > x.v); }); }
  function weight() {
    if (S.lv === 0) { // สัตว์ 3 ตัว เลขไม่ซ้ำ
      var a; do { a = mix(ANIM).slice(0, 3).map(function (x) { var v = rnd(x[2], x[3]); return { e: x[0], n: x[1], v: v * 1000, t: v + ' กก.' }; }); } while (a[0].v === a[1].v || a[1].v === a[2].v || a[0].v === a[2].v);
      return a;
    }
    var f = mix(FOOD), k = rnd(1, 3), v;
    if (S.lv === 1) v = uniq(4, function (i) { return (i < 2 ? k : rnd(1, 4)) * 1000 + rnd(1, 9) * 100; }); // อย่างน้อย 2 อย่าง กก. เท่ากัน ต้องดูขีด
    else do { v = uniq(4, function () { return rnd(3, 29) * 100; }); } while (v.some(function (x) { return x % 1000 === 0; }) || !v.some(function (x) { return x > 1000; }) || !v.some(function (x) { return x < 1000; }));
    var u = mix([0, 1, 2, rnd(0, 2)]); // ยาก: กรัม ขีด กก. ปนกัน
    return v.map(function (g, i) { var m = u[i] === 2 && g < 1000 ? 0 : u[i]; return { e: f[i][0], n: f[i][1], v: g, t: S.lv === 1 || m === 2 ? kk(g) : m ? g / 100 + ' ขีด' : th(g) + ' กรัม', base: th(g) + ' กรัม' }; });
  }
  function tall() {
    var ks = mix(window.KidArt.kids), c, v, u = mix([0, 0, 1, 1]);
    if (S.lv === 0) v = uniq(3, function () { return rnd(17, 28) * 5; });
    else if (S.lv === 1) { c = rnd(95, 128); v = uniq(4, function (i) { return i < 2 ? c + rnd(0, 4) : rnd(c - 8, c + 14); }); }
    else { c = rnd(101, 109); v = uniq(4, function (i) { return !i ? c : i === 1 ? 100 + (c - 100) * 10 + rnd(0, 5) : rnd(103, 145); }); v = v.map(function (x) { return Math.min(x, 146); }); if (uniqN(v) < 4) return tall(); }
    return v.map(function (x, i) { return { kid: ks[i], n: ks[i].n, v: x, t: S.lv === 2 && (u[i] || !i) ? '1 เมตร ' + (x - 100) + ' ซม.' : x + ' ซม.', base: x + ' ซม.' }; });
  }
  function uniqN(l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }).length; }
  function make() {
    var up = S.up0 === (S.i % 2 === 0), l = S.k === 'w' ? weight() : tall(), o;
    do { o = mix(l); } while (sorted(o, up)); // ไม่ให้เรียงถูกมาตั้งแต่แรก
    return { up: up, list: o };
  }

  /* ---------- หน้าเลือก ---------- */
  function stop() { clearInterval(S.iv); clearTimeout(S.t); S.iv = S.t = 0; S.at = S.sum = 0; S.lock = false; }
  function secs() { return (S.sum + (S.at ? Date.now() - S.at : 0)) / 1000; }
  function setup() {
    stop(); S.q = null;
    env.render('<div class="u-pg u-narrow"><h1>จัดแถว <span>Line Up</span></h1><section class="u-card"><div class="u-form">' +
      '<div class="u-fld">เรียงตาม<div class="u-pick u-p2">' + ['w', 'h'].map(function (k) { return '<button type="button" data-so="k' + k + '" aria-pressed="' + (k === S.k) + '"><b>' + (k === 'w' ? '⚖️ ' : '🧍 ') + KIND[k].name + '</b></button>'; }).join('') + '</div></div>' +
      '<div class="u-fld">ระดับ<div class="u-pick u-three">' + LV[S.k].map(function (l, i) { return '<button type="button" data-so="l' + i + '" aria-pressed="' + (i === S.lv) + '"><b>' + l[0] + '</b><small>' + l[1] + '</small></button>'; }).join('') + '</div></div>' +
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
  function next() { S.q = make(); S.sel = -1; S.wrong = 0; S.msg = ''; S.bad = []; S.lock = false; S.at = Date.now(); draw(); if (window.GameSay.on()) say(ask()); }
  function ends() { var K = KIND[S.k]; return S.q.up ? [K.lo, K.hi] : [K.hi, K.lo]; }
  function ask() { var e = ends(); return 'เรียงจาก ' + e[0] + ' ไป ' + e[1]; }
  function say(l) { env.speak(window.GameSay.list([].concat(l))); }
  function face(x) {
    if (!x.kid) return '<span class="u-se">' + x.e + '</span>';
    var A = window.KidArt, s = '';
    if (S.lv === 2 && !S.lock) return '<svg class="u-sk" viewBox="0 60 130 386" aria-hidden="true"><rect y="60" width="130" height="386" fill="#EAF6FF"/><text x="65" y="170" font-size="64" font-weight="700" fill="#7FB3D5" text-anchor="middle">?</text>' +
      '<svg x="5" y="200" width="120" height="120" style="width:120px;height:120px;fill:#000;stroke:none" viewBox="15 ' + (A.yOf(120) - 8) + ' 100 100">' + A.svg(x.kid, 120, 65, 0) + '</svg></svg>'; // ยาก: เห็นแค่หน้า ต้องเทียบจากตัวเลข ตอบถูกแล้วค่อยเห็นตัวจริง
    for (var c = 0; c <= 150; c += 10) s += '<path d="M0 ' + A.yOf(c) + 'h130" stroke="#B9D7EA" stroke-width="' + (c % 50 ? 1 : 2.5) + '"/>';
    return '<svg class="u-sk" viewBox="0 60 130 386" aria-hidden="true"><rect y="60" width="130" height="386" fill="#EAF6FF"/>' + s + '<rect y="440" width="130" height="8" fill="#C9A36B"/>' + A.svg(x.kid, x.v, 65, 0) + '</svg>';
  }
  function draw(focus) {
    var e = ends(), q = S.q;
    env.render('<div class="u-pg u-play"><div class="u-hd u-mh"><div class="u-pls"><span class="u-pl" style="--c:var(--pri)">ข้อ <b>' + (S.i + 1) + '/' + N + '</b></span><span class="u-pl" role="timer" style="--c:var(--ink)">เวลา <b id="sot">' + UI.clock(secs()) + '</b></span><span class="u-pl" style="--c:var(--ink)">ผิด <b>' + (S.tries - S.i - (S.lock ? 1 : 0)) + '</b></span></div>' +
      '<button type="button" class="u-btn" data-so="set">เลือกใหม่</button></div>' +
      '<div class="u-lu"><h1 class="u-sa"><button type="button" class="u-hb" data-so="say" aria-label="อ่านให้ฟัง">' + UI.svg('sound') + '</button><span>เรียงจาก <b>' + e[0] + '</b> ไป <b>' + e[1] + '</b></span></h1>' +
      '<div class="u-sn"><span>' + e[0] + '</span><i></i><span>' + e[1] + '</span></div>' +
      '<div class="u-so" style="--n:' + q.list.length + '">' + q.list.map(function (x, i) {
        return '<button type="button" class="u-lc' + (S.lock ? ' u-ok' : S.sel === i ? ' u-on' : S.bad.indexOf(i) >= 0 ? ' u-no' : '') + '" data-sc="' + i + '" aria-label="ที่ ' + (i + 1) + ' ' + x.n + ' ' + x.t + '"' + (S.lock ? ' disabled' : '') + '>' + face(x) + '<span class="u-sm2">' + x.n + '</span><b>' + x.t.replace(/ (กก\.|ขีด|กรัม|ซม\.|เมตร)/g, '\u00a0$1') + '</b></button>';
      }).join('') + '</div><p class="u-sg' + (S.lock ? ' u-yes' : '') + '" role="status">' + (S.msg || 'ลากการ์ดไปวางที่ใหม่ หรือกดทีละ 2 ใบเพื่อสลับกัน') + '</p>' +
      '<button type="button" class="u-btn u-p u-wide" data-so="ok"' + (S.lock ? ' disabled' : '') + '>ตรวจคำตอบ</button>' + window.GameSay.box() + '</div></div>', true);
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
      S.sum += Date.now() - S.at; S.at = 0; S.lock = true; S.bad = []; S.msg = 'ถูกต้อง!'; draw(); // หยุดเวลาระหว่างรอข้อต่อไป
      if (window.GameSay.on()) say('ถูกต้อง');
      S.t = setTimeout(function () { if (!env.alive()) return stop(); if (++S.i < N) next(); else end(); }, 1300);
      return;
    }
    l.forEach(function (x, i) { if (j < 0 && i && (q.up ? l[i - 1].v > x.v : l[i - 1].v < x.v)) j = i; });
    var a = l[j - 1], b = l[j], big = a.v > b.v ? a : b, small = big === a ? b : a; S.wrong++; S.bad = [j - 1, j];
    if (S.wrong === 1) S.msg = 'ยังไม่ถูก ดู 2 ใบนี้อีกที ' + (S.lv === 2 ? (S.k === 'w' ? 'เปลี่ยนเป็นกรัมก่อน 1 กก. = 1,000 กรัม 1 ขีด = 100 กรัม' : 'เปลี่ยนเป็นเซนติเมตรก่อน 1 เมตร = 100 ซม.') : S.lv === 1 && S.k === 'w' ? 'ดู กก. ก่อน ถ้าเท่ากันค่อยดูขีด' : 'เลขไหนมากกว่า ' + K.more);
    else S.msg = big.n + K.more + small.n + (S.lv === 2 ? ' เพราะ ' + big.base + ' มากกว่า ' + small.base : '') + ' ' + big.n + 'ต้องอยู่ทาง' + (q.up ? 'ขวา' : 'ซ้าย') + 'ของ' + small.n;
    draw(); if (window.GameSay.on()) say(S.msg);
  }
  function end() {
    var t = Math.max(1, Math.round(S.sum / 1000)), miss = S.tries - N; clearInterval(S.iv); S.iv = 0;
    UI.dlg('<h1 id="dlgt">เรียงครบ ' + N + ' ข้อแล้ว</h1><p>' + (miss ? 'ผิด ' + miss + ' ครั้ง' : 'เก่งมาก ไม่ผิดเลย') + ' ใช้เวลา <b>' + UI.dur(t) + '</b></p><p id="sores"></p>' +
      '<div class="u-bs"><button type="button" class="u-btn" data-so="set">ดู Score Board</button><button type="button" class="u-btn u-p" data-so="go">เล่นอีกครั้ง</button></div>');
    if (window.GameSay.on()) say('เรียงครบแล้ว ' + (miss ? 'ผิด ' + miss + ' ครั้ง' : 'เก่งมาก ไม่ผิดเลย'));
    env.best(size(), S.tries, t).then(function (m) { var p = document.getElementById('sores'); if (p && m) p.textContent = m; });
  }
  document.addEventListener('click', function (e) {
    if (!env || !env.alive() || !e.target.closest) return;
    var c = e.target.closest('[data-sc]'), b = e.target.closest('[data-so]'), a = b && b.getAttribute('data-so');
    if (c) { if (e.detail === 0 && !S.lock && !c.disabled) tap(Number(c.getAttribute('data-sc'))); return; } // กดด้วยแป้นพิมพ์
    if (!a) return;
    if (a === 'ok') return check();
    if (a === 'say') return say([ask()].concat(S.q.list.map(function (x) { return x.n + ' ' + x.t; })));
    if (a.charAt(0) === 'k') { S.k = a.charAt(1); setup(); }
    else if (a.charAt(0) === 'l') { S.lv = Number(a.charAt(1)); setup(); }
    else { UI.close(); return a === 'go' ? start() : setup(); }
    var f = document.querySelector('[data-so="' + a + '"]'); if (f) f.focus({ preventScroll: true });
  });
  function miss(v) { return v <= N ? 'ไม่ผิดเลย' : 'ผิด ' + (v - N) + ' ครั้ง'; }
  var META = { note: 'ใครผิดน้อยกว่าอยู่อันดับสูงกว่า ถ้าเท่ากันดูเวลา', sizes: ['w', 'h'].reduce(function (o, k, j) { return o.concat(LV[k].map(function (l, i) { return [j * 3 + i + 1, 'เรียง' + KIND[k].name, l[0]]; })); }, []),
    cell: function (r) { return '<td class="u-r"><b>' + miss(r.v) + '</b></td><td class="u-r">' + UI.clock(r.t) + '</td>'; }, say: function (r) { return miss(r.v) + ' ใช้เวลา ' + UI.dur(r.t); } };
  window.Games = window.Games || {};
  window.Games.sort = function (el, e) { env = e; S.drag = false; setup(); };
  window.Games.sort.ui = true;
  window.Games.sort.board = META; // app.js ใช้วาด Score Board
  window.Games.sort.test = S; // ให้ทดสอบได้
})();
