// เกมหาเลข 1–25 Number Hunt: กดเลข 1 ถึง 25 ตามลำดับให้เร็วที่สุด จับเวลาแบบนับขึ้น มี Score Board
// env (จาก app.js) = { render(html, keep), alive(), best(size, วินาที) → Promise<ข้อความ>, board(size, el) }
(function () {
  'use strict';
  var N = 25, UI = window.UI, env = null, S = { at: 0, n: 0, iv: 0, miss: 0 };
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function stop() { clearInterval(S.iv); S.iv = 0; S.at = 0; }
  function setup() {
    stop();
    env.render('<div class="u-pg u-narrow"><h1>หาเลข 1–25 <span>Number Hunt</span></h1><section class="u-card"><div class="u-form">' +
      '<p>กดเลข 1 ถึง 25 เรียงตามลำดับให้เร็วที่สุด เวลาเริ่มเดินทันทีที่เห็นตัวเลข</p><button type="button" class="u-btn u-p u-wide" data-nh="go">เริ่มเล่น</button></div></section>' +
      '<h2>Score Board <small>' + META.note + '</small></h2><div id="nboard"></div></div>', true);
    env.board(N, document.getElementById('nboard'));
  }
  function start() {
    stop(); S.n = 1; S.miss = 0;
    var l = []; for (var i = 1; i <= N; i++) l.push(i);
    env.render('<div class="u-pg u-play"><div class="u-hd u-mh"><div class="u-pls"><span class="u-pl" role="status" style="--c:var(--pri)">หาเลข <b id="nx">1</b></span><span class="u-pl" role="timer" style="--c:var(--ink)">เวลา <b id="nt">0:00</b></span></div>' +
      '<button type="button" class="u-btn" data-nh="set">เลือก Level</button></div><div class="u-nh">' + mix(l).map(function (n) { return '<button type="button" data-nh="' + n + '"><span>' + n + '</span></button>'; }).join('') + '</div></div>', true);
    S.at = window.GameBack.now();
    S.iv = setInterval(function () { var t = document.getElementById('nt'); if (!t || !env.alive()) return stop(); t.textContent = UI.clock((window.GameBack.now() - S.at) / 1000); }, 200);
  }
  function hit(b, n) {
    if (!S.at || n < S.n) return;
    if (n !== S.n) { S.miss++; b.classList.remove('u-no'); void b.offsetWidth; b.classList.add('u-no'); return; }
    var sec = Math.max(0.1, Math.round((window.GameBack.now() - S.at) / 100) / 10);
    b.classList.remove('u-no'); b.classList.add('u-ok'); S.n++;
    if (S.n <= N) { document.getElementById('nx').textContent = S.n; return; }
    stop(); document.getElementById('nt').textContent = UI.clock(sec);
    UI.dlg('<h1 id="dlgt">ครบ 25 เลขแล้ว</h1><p>ใช้เวลา <b>' + UI.dur(sec, 1) + '</b>' + (S.miss ? ' กดผิด ' + S.miss + ' ครั้ง' : ' ไม่กดผิดเลย') + '</p><p id="nres"></p>' +
      '<div class="u-bs"><button type="button" class="u-btn" data-nh="set">ดู Score Board</button><button type="button" class="u-btn u-p" data-nh="go">เล่นอีกครั้ง</button></div>');
    env.best(N, sec).then(function (m) { var p = document.getElementById('nres'); if (p && m) p.textContent = m; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-nh]'); if (!b || !env || !env.alive()) return;
    var a = b.getAttribute('data-nh');
    if (Number(a)) return hit(b, Number(a));
    UI.close();
    if (a === 'go') return start();
    setup();
  });
  var META = { note: 'ใครใช้เวลาน้อยกว่าอยู่อันดับสูงกว่า', sizes: [[N, 'เลข 1–25', '']],
    cell: function (r) { return '<td class="u-r"><b>' + UI.dur(r.v, 1) + '</b></td>'; }, say: function (r) { return 'ใช้เวลา ' + UI.dur(r.v, 1); } };
  window.Games = window.Games || {};
  window.Games.hunt = function (el, e) { env = e; setup(); };
  window.Games.hunt.ui = true;
  window.Games.hunt.board = META; // app.js ใช้วาด Score Board
})();
