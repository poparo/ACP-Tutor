// เกมจับคู่ภาพ Memory Match: 8–60 ภาพ เล่น 1–4 คนผลัดกันบนเครื่องเดียว เล่นคนเดียวจับเวลาแบบนับขึ้น (เริ่มเมื่อเปิดภาพแรก)
// env (จาก app.js) = { esc, render(html, keep), alive(), best(size, เปิดกี่ครั้ง, วินาที) → Promise<ข้อความ>, board(size, el) }
(function () {
  'use strict';
  // จำนวนภาพ, ระดับ, คอลัมน์จอแนวตั้ง, คอลัมน์จอแนวนอน
  var MM = [[8, 'ง่าย', 2, 4], [16, 'กลาง', 4, 4], [24, 'ยาก', 4, 6], [40, 'ยากมาก', 5, 8], [60, 'ยากที่สุด', 6, 10]];
  var PIC = ['🐶', '🐱', '🐰', '🐼', '🦁', '🐸', '🐵', '🐔', '🐧', '🐘', '🦒', '🐢', '🐙', '🦋', '🐬', '🍎', '🍌', '🍇', '🍉', '🍓', '🍍', '🥕', '🌽', '🍩', '🚗', '🚌', '🚀', '⚽', '🌈', '🎈'];
  var UI = window.UI, G = { n: 16, p: 1, on: false, c: [], up: [], got: [], now: 0, tries: 0, t: 0, at: 0, iv: 0, sec: 0 }, env = null;
  function size(n) { return MM.filter(function (m) { return m[0] === n; })[0]; }
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function stop() { clearTimeout(G.t); clearInterval(G.iv); G.at = 0; G.sec = 0; G.on = false; G.up = []; G.t = 0; }
  function start() {
    stop();
    var c = []; mix(PIC.slice()).slice(0, G.n / 2).forEach(function (e) { c.push({ e: e, by: -1 }, { e: e, by: -1 }); });
    G.on = true; G.got = []; for (var i = 0; i < G.p; i++) G.got.push(0);
    G.now = 0; G.tries = 0; G.c = mix(c);
    draw();
  }
  function card(c, i) {
    var on = c.by >= 0 || G.up.indexOf(i) >= 0;
    return '<button type="button" class="u-mc' + (on ? ' u-on' : '') + (c.by >= 0 ? ' u-ok' : '') + '" data-mc="' + i + '"' + (c.by >= 0 ? ' style="--c:var(--p' + (c.by + 1) + ')"' : '') + ' aria-label="ภาพที่ ' + (i + 1) + ' ' + (on ? c.e : 'ยังไม่เปิด') + '">' + (on ? '<span>' + c.e + '</span>' : '') + '</button>';
  }
  function tile(g, i, cur) { return '<span class="u-pl u-pp"' + (cur ? ' aria-current="true"' : '') + ' style="--c:var(--p' + (i + 1) + ')"><span>Player ' + (i + 1) + '</span> <b>' + g + ' คู่</b></span>'; }
  function setup() {
    var one = G.p === 1;
    env.render('<div class="u-pg" style="max-width:calc(34*var(--u));margin:auto"><h1>จับคู่ภาพ <span>Memory Match</span></h1><section class="u-card"><div class="u-form">' +
      '<div class="u-fld">จำนวนภาพ<div class="u-pick u-five">' + MM.map(function (m) { return '<button type="button" data-mn="' + m[0] + '" aria-pressed="' + (m[0] === G.n) + '"><b>' + m[0] + '</b><small>' + m[1] + '</small></button>'; }).join('') + '</div></div>' +
      '<div class="u-fld">ผู้เล่น<div class="u-pick">' + [1, 2, 3, 4].map(function (p) { return '<button type="button" data-mp="' + p + '" aria-pressed="' + (p === G.p) + '"><b>' + p + '</b><small>คน</small></button>'; }).join('') + '</div></div>' +
      '<p class="u-mut" style="font-size:.9em">' + (one ? 'เปิดทีละ 2 ภาพ จำให้ได้ว่าภาพไหนอยู่ตรงไหน เวลาเริ่มเดินเมื่อเปิดภาพแรก' : 'ผลัดกันเปิดคนละ 2 ภาพบนเครื่องเดียวกัน ได้คู่แล้วเล่นต่อ ใครได้คู่มากที่สุดชนะ') + '</p>' +
      '<button type="button" class="u-btn u-p" data-ms style="justify-content:center">เริ่มเล่น</button></div></section>' +
      (one ? '<h2>Score Board <small>' + META.note + '</small></h2><div id="mboard"></div>' : '') + '</div>', true);
    if (one) env.board(G.n, document.getElementById('mboard'));
  }
  function draw() {
    var o = size(G.n), f = document.activeElement && document.activeElement.getAttribute('data-mc');
    env.render('<div class="u-pg u-play"><div class="u-hd u-mh"><div class="u-pls"' + (G.p > 1 ? ' role="status"' : '') + '>' +
      (G.p === 1 ? '<span role="status"><span class="u-pl" style="--c:var(--pri)">ได้ <b>' + G.got[0] + '/' + G.n / 2 + '</b> คู่</span> <small>เปิดไป ' + G.tries + ' ครั้ง</small></span><span class="u-pl" role="timer" style="--c:var(--ink)">เวลา <b id="mt">' + UI.clock(secs()) + '</b></span>' : G.got.map(function (g, i) { return tile(g, i, i === G.now); }).join('')) +
      '</div><button type="button" class="u-btn" data-mx>เลือก Level</button></div>' +
      '<div class="u-mm" style="--cp:' + o[2] + ';--rp:' + G.n / o[2] + ';--cl:' + o[3] + ';--rl:' + G.n / o[3] + '">' + G.c.map(card).join('') + '</div></div>', true);
    var b = f != null && document.querySelector('[data-mc="' + f + '"]'); if (b) b.focus({ preventScroll: true });
  }
  function flip(i) {
    if (!G.on || G.t || G.up.indexOf(i) >= 0 || !G.c[i] || G.c[i].by >= 0) return;
    if (G.p === 1 && !G.at) { G.at = window.GameBack.now(); G.iv = setInterval(function () { var t = document.getElementById('mt'); if (!t || !env.alive()) return clearInterval(G.iv); t.textContent = UI.clock(secs()); }, 250); }
    G.up.push(i);
    if (G.up.length === 2) {
      var a = G.c[G.up[0]], b = G.c[G.up[1]]; G.tries++;
      if (a.e === b.e) { a.by = b.by = G.now; G.got[G.now]++; G.up = []; }
      else G.t = setTimeout(function () { G.t = 0; G.up = []; G.now = (G.now + 1) % G.p; if (G.on && env.alive()) draw(); }, 1100);
    }
    var all = G.c.every(function (c) { return c.by >= 0; });
    if (all && G.p === 1) { G.sec = Math.max(1, Math.round((window.GameBack.now() - G.at) / 1000)); clearInterval(G.iv); }
    draw();
    if (all) end();
  }
  function secs() { return G.sec || (G.at ? Math.floor((window.GameBack.now() - G.at) / 1000) : 0); }
  function end() {
    var r = G.got.map(function (g, i) { return { g: g, i: i }; }).sort(function (a, b) { return b.g - a.g; }), w = r.filter(function (x) { return x.g === r[0].g; });
    UI.dlg('<h1 id="dlgt">' + (G.p === 1 ? 'เก่งมาก จับคู่ครบแล้ว' : w.length > 1 ? 'เสมอกัน ' + w.map(function (x) { return 'Player ' + (x.i + 1); }).join(' กับ ') : 'Player ' + (w[0].i + 1) + ' ชนะ') + '</h1>' +
      (G.p === 1 ? '<p>ครบ ' + G.n / 2 + ' คู่ เปิดไป ' + G.tries + ' ครั้ง ใช้เวลา ' + UI.dur(G.sec) + '</p><p id="mres"></p>' : '<div class="u-pls">' + r.map(function (x) { return tile(x.g, x.i); }).join('') + '</div>') +
      '<div class="u-bs"><button type="button" class="u-btn" data-mx>เลือก Level</button><button type="button" class="u-btn u-p" data-ms>เล่นอีกครั้ง</button></div>');
    if (G.p === 1) env.best(G.n, G.tries, G.sec).then(function (msg) { var p = document.getElementById('mres'); if (p && msg) p.textContent = msg; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-mc],[data-mn],[data-mp],[data-ms],[data-mx]'); if (!b || !env || !env.alive()) return;
    var v = function (k) { return b.getAttribute(k); };
    if (v('data-mc') != null) return flip(Number(v('data-mc')));
    if (v('data-mn')) { G.n = Number(v('data-mn')); setup(); return refocus('[data-mn="' + G.n + '"]'); }
    if (v('data-mp')) { G.p = Number(v('data-mp')); setup(); return refocus('[data-mp="' + G.p + '"]'); }
    UI.close();
    if (v('data-ms') != null) return start();
    stop(); setup();
  });
  function refocus(s) { var x = document.querySelector(s); if (x) x.focus({ preventScroll: true }); }
  var META = { note: 'เล่นคนเดียว ใครเปิดน้อยครั้งกว่าอยู่อันดับสูงกว่า ถ้าเท่ากันดูเวลา', sizes: MM.map(function (m) { return [m[0], m[0] + ' ภาพ', m[1]]; }),
    cell: function (r) { return '<td class="u-r"><b>' + r.v + '</b> <small>ครั้ง</small></td><td class="u-r">' + (r.t ? UI.clock(r.t) : '<small>ไม่มีเวลา</small>') + '</td>'; },
    say: function (r) { return 'เปิด ' + r.v + ' ครั้ง' + (r.t ? ' ใช้เวลา ' + UI.dur(r.t) : ''); } };
  window.Games = window.Games || {};
  window.Games.match = function (el, e) { env = e; stop(); setup(); };
  window.Games.match.ui = true; // ใช้หน้าตาแบบใหม่ (app.js ไม่ใส่แถบหัวเกม)
  window.Games.match.board = META; // app.js ใช้วาด Score Board
  window.GAME_PICS = PIC; // ใช้ในเกมอะไรมาต่อไปด้วย
})();
