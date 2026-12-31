/* มินิเกม: เกมสั้นๆ 20 เกม เลือกเองจากเมนู หรือสุ่มเล่นทีละ 5 เกมไม่ซ้ำ ไม่จับเวลา ไม่มี Score Board
   ไฟล์นี้คือเมนู หน้าเล่น และหน้าจบ ตัวเกมอยู่ใน assets/mini/games.js โหลดเมื่อเข้าเกมเท่านั้น
   (คัดมาจากมินิเกมของเกมหนีผีด้วย _tools/mini/port.py) ชื่อเกมและจำนวนต่อรอบอยู่ใน data/games/mini.json
   env (จาก app.js) = { render, alive(), cfg } */
(function () {
  'use strict';
  const IDS = 'wire lamp pipe keys stop weigh tv torn glass xray files torch gears steam flip socks leaks pump lock maze'.split(' ');
  const VER = ((document.currentScript && document.currentScript.src || '').match(/\?.*$/) || [''])[0]; // เลขเวอร์ชันท้ายไฟล์ ใช้กับไฟล์ข้างในด้วย
  const $ = id => document.getElementById(id), SEEN = {};
  const DICE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" stroke-width="2.8"/></svg>';
  const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
  const SND = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>${on ? '<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>' : '<path d="m16.5 9.5 5 5m0-5-5 5"/>'}</svg>`;
  const STAR = [[4, 6], [78, 3], [84, 70], [1, 76], [41, -3]].map((p, i) => `<svg viewBox="0 0 24 24" style="--i:${i};left:${p[0]}%;top:${p[1]}%"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`).join('');
  let wait = null;

  // โหลดตัวเกมกับตัวหนังสือบนแผ่นเกมครั้งเดียว โหลดไม่ได้ = กดลองใหม่ได้
  function load() {
    return wait = wait || new Promise((ok, bad) => {
      const s = document.createElement('script'); s.src = 'assets/mini/games.js' + VER;
      s.onload = () => window.MiniGames ? ok() : bad(); s.onerror = () => { s.remove(); bad(); }; document.head.appendChild(s);
    }).then(() => Promise.all([['thai', 'U+0E00-0E7F,U+200C-200D,U+25CC'], ['latin', 'U+0000-00FF']].map(f => { // ฟอนต์เดียวกับเกมหนีผี
      const x = new FontFace('Bai Jamjuree', `url(assets/chase/fonts/bai-jamjuree-${f[0]}-700-normal.woff2)`, { weight: '700', unicodeRange: f[1] }); document.fonts.add(x); return x.load();
    })).catch(() => {})).catch(e => { wait = null; throw e; });
  }

  function play(env) {
    const cfg = env.cfg, ROUND = cfg.round, GAMES = cfg.games.map(g => ({ id: g[0], name: g[1] })), { G, canvas } = window.MiniGames;
    env.render(`<div id="mg-app"><section id="mgMenu"></section>
<section id="mgPlay" hidden><div class="mg-hud"><button type="button" class="u-btn" data-mg="menu">${BACK}เลือกเกม</button><div id="mgDots" role="img"></div><button type="button" class="u-btn" id="mgMute" data-mg="mute"></button></div>
<h1 id="mgTitle"></h1><div class="mg-box"><canvas id="mgC" width="360" height="360" role="img" aria-labelledby="mgTitle"></canvas><div class="mg-star" aria-hidden="true">${STAR}</div></div>
<div id="mgSay" role="status"><span id="mgTip"></span></div><div id="mgFoot" hidden></div></section>
<section id="mgEnd" hidden></section></div>`);
    const root = $('mg-app'), S = { scr: 'menu', list: [], i: 0, rnd: false, won: false, top: 0 }; let last = [];
    const M = G.makeMini({ ease: () => cfg.ease, mistake() { const t = $('mgSay'); t.classList.remove('mg-oops'); void t.offsetWidth; t.classList.add('mg-oops'); }, done() { S.won = true; last = S.list; foot(); }, quit() {} });
    const cur = () => S.list[S.i], more = () => S.rnd && S.i + 1 < S.list.length, pic = g => `<img src="${SEEN[g.id]}" alt="" width="240" height="240">`;

    // ภาพในเมนู = ภาพจริงของแต่ละเกม วาดครั้งเดียว
    GAMES.forEach(g => { if (SEEN[g.id]) return; M.shot(g.id, g.id === 'leaks' ? 60 : g.id === 'tv' ? 1 : 2); SEEN[g.id] = canvas(240, 240, c => c.drawImage($('mgC'), 0, 0, 240, 240)).toDataURL('image/webp', .85); });
    $('mgMenu').innerHTML = `<div class="u-pg"><header class="mg-top"><div class="mg-fan" aria-hidden="true">${[15, 1, 12].map(i => pic(GAMES[i % GAMES.length])).join('')}</div><div><h1>มินิเกม</h1><p class="u-mut">เกมสั้นๆ ${GAMES.length} เกม ฝึกจำและสังเกต ไม่จับเวลา</p></div></header>
<button type="button" class="u-btn u-p u-wide mg-go" data-mg="rnd">${DICE}สุ่มเล่น ${ROUND} เกม</button><h2>หรือเลือกเอง</h2>
<div class="mg-grid">${GAMES.map((g, i) => `<button type="button" class="mg-card" data-mg="g${i}">${pic(g)}<b>${g.name}</b></button>`).join('')}</div></div>`;

    function foot() {
      const d = $('mgDots'), f = $('mgFoot');
      d.innerHTML = S.rnd ? S.list.map((_, i) => `<i class="${i < S.i || i === S.i && S.won ? 'mg-ok' : i === S.i ? 'mg-on' : ''}"></i>`).join('') : ''; d.setAttribute('aria-label', S.rnd ? `เกมที่ ${S.i + 1} จาก ${S.list.length}` : ''); d.hidden = !S.rnd;
      $('mgPlay').classList.toggle('mg-won', S.won); f.hidden = !S.won; if (!S.won) return;
      $('mgTip').textContent = ['เก่งมาก ทำสำเร็จแล้ว', 'เยี่ยมเลย เสร็จแล้ว', 'ทำได้แล้ว เก่งจัง'][Math.random() * 3 | 0];
      f.innerHTML = S.rnd ? `<button type="button" class="u-btn u-p u-wide mg-go" data-mg="next">${more() ? 'เกมถัดไป' : 'เล่นครบแล้ว'}</button>` : '<button type="button" class="u-btn" data-mg="again">เล่นอีกครั้ง</button><button type="button" class="u-btn u-p" data-mg="menu">เลือกเกมอื่น</button>';
      f.querySelector('.u-p').focus({ preventScroll: true });
    }
    function show(scr) { S.scr = scr; [['menu', 'mgMenu'], ['play', 'mgPlay'], ['end', 'mgEnd']].forEach(k => { $(k[1]).hidden = k[0] !== scr; }); window.scrollTo(0, scr === 'menu' ? S.top : 0); }
    function open() { S.won = false; $('mgTitle').textContent = cur().name; show('play'); M.open(cur()); foot(); }
    function finish() {
      $('mgEnd').innerHTML = `<div class="u-pg u-narrow mg-end"><h1>เล่นครบ ${S.list.length} เกมแล้ว เก่งมาก</h1><div class="mg-row">${S.list.map((g, i) => `<figure style="--i:${i}">${pic(g)}<figcaption>${g.name}</figcaption></figure>`).join('')}</div><button type="button" class="u-btn u-p u-wide mg-go" data-mg="rnd">${DICE}สุ่มอีก ${ROUND} เกม</button><button type="button" class="u-btn u-wide mg-go" data-mg="menu">กลับไปเลือกเกม</button></div>`; show('end');
    }
    // สุ่มไม่ซ้ำในรอบ และเลี่ยงเกมของรอบที่แล้วด้วยถ้ายังมีเกมอื่นพอ
    function draw() { let l = GAMES.filter(g => last.length < 2 || last.indexOf(g) < 0); if (l.length < ROUND) l = GAMES.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l.slice(0, ROUND); }
    function sound() { const on = !G.sound.muted; $('mgMute').innerHTML = SND(on); $('mgMute').setAttribute('aria-label', on ? 'ปิดเสียง' : 'เปิดเสียง'); }
    function act(a) {
      G.sound.start(); if (a === 'mute') { G.sound.mute(!G.sound.muted); return sound(); }
      if (S.scr === 'menu') S.top = window.pageYOffset;
      if (a === 'rnd') { S.rnd = true; S.list = draw(); S.i = 0; open(); }
      else if (/^g\d+$/.test(a)) { S.rnd = false; S.list = [GAMES[+a.slice(1)]]; S.i = 0; open(); }
      else if (a === 'again') open();
      else if (a === 'next') { if (more()) { S.i++; open(); } else { M.close(); finish(); } }
      else if (a === 'menu') { M.close(); show('menu'); }
    }
    root.addEventListener('click', e => { const b = e.target.closest('[data-mg]'); if (b) act(b.getAttribute('data-mg')); });
    sound(); if (window.ResizeObserver) new ResizeObserver(() => M.size()).observe($('mgC'));
    let t0 = 0; // ออกจากหน้าเกม = หยุดวาดและหยุดเสียง
    requestAnimationFrame(function loop(t) { if (!root.isConnected || !env.alive()) { M.close(); G.sound.rest(); return; } const dt = Math.min(.05, (t - t0) / 1000); t0 = t; if (S.scr === 'play' && !document.hidden && !window.GameBack.asking()) M.tick(dt); requestAnimationFrame(loop); });
  }

  function start(env) {
    env.render('<p id="mgLoad" class="u-mut" role="status">กำลังเปิดเกม…</p>'); const el = $('mgLoad'), here = () => env.alive() && el.isConnected;
    load().then(() => { if (here()) play(env); }, () => {
      if (!here()) return;
      env.render('<div class="u-pg u-narrow"><p>เปิดเกมไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่</p><button type="button" class="u-btn u-p u-wide" id="mgRe">ลองใหม่</button></div>'); $('mgRe').onclick = () => start(env);
    });
  }
  window.Games = window.Games || {};
  const game = window.Games.mini = (el, env) => start(env);
  game.ui = true;
  game.check = c => { // check-site.js
    const bad = [], l = Array.isArray(c.games) ? c.games : [], ids = l.map(g => g[0]);
    if (ids.some(i => IDS.indexOf(i) < 0)) bad.push('games: มี id ที่ไม่รู้จัก ใช้ได้: ' + IDS.join(' '));
    if (new Set(ids).size !== ids.length) bad.push('games: id ซ้ำ');
    if (l.some(g => !g[1])) bad.push('games: ทุกเกมต้องมีชื่อ');
    if (!(c.round > 0 && c.round <= l.length)) bad.push('round ต้องมากกว่า 0 และไม่เกินจำนวนเกม');
    if (!(c.ease > 0 && c.ease <= 1)) bad.push('ease ต้องมากกว่า 0 ไม่เกิน 1 (น้อย = ง่าย)');
    return bad;
  };
})();
