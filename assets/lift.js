// เกมลิฟต์หลอน Haunted Elevator: หนีผีจากชั้น 5 ลงมาออกตึก จับเวลาแบบนับขึ้น Score Board แยกโหมดเด็กกับโหมดหลอน
// ไฟล์นี้คือประตูเข้าเกม ตัวเกมอยู่ใน assets/lift/ โหลดตอนเปิดเกมเท่านั้น ความยากและคำศัพท์อยู่ใน data/games/lift.json
// เกมวางทับเต็มจอและอยู่ใน shadow DOM หน้าตาเกมกับเว็บจะได้ไม่ชนกัน
// env (จาก app.js) = { render, alive(), best(size, วินาที) → Promise<ข้อความ>, mine(size), top(size) → Promise<{ name, rows }>, who, cfg }
(function () {
  'use strict';
  var UI = window.UI, DIR = 'assets/lift/', FILES = ['sound', 'horror', 'art', 'glass', 'words', 'game'], SIZE = { kid: 1, full: 2 }, TOP = 5;
  var VER = ((document.currentScript && document.currentScript.src || '').match(/\?.*$/) || [''])[0]; // เลขเวอร์ชันที่ติดท้ายไฟล์นี้ตอนขึ้นเว็บ ใช้กับไฟล์ข้างในด้วย
  var FONT = 'https://fonts.googleapis.com/css2?family=Bai+Jamjuree:wght@500;600;700&family=Chakra+Petch:wght@600;700&family=Srisakdi&display=swap';
  var env = null, quit = null, ready = null, leaving = false;

  function clock(s) { return UI.clock(Math.round(s)); } // เก็บเป็นวินาทีเต็ม ให้ตรงกับที่บันทึกใน Score Board
  function add(tag, a, into) { // ใส่ไฟล์แล้วรอจนโหลดเสร็จ
    return new Promise(function (ok, no) {
      var x = document.createElement(tag); Object.keys(a).forEach(function (k) { x[k] = a[k]; });
      x.onload = ok; x.onerror = function () { x.remove(); no(new Error('โหลดเกมไม่สำเร็จ')); }; (into || document.head).appendChild(x);
    });
  }
  function load(cfg) {
    var LG = window.LiftGame = window.LiftGame || {}; LG.cfg = LG.cfg || {};
    Object.keys(LG.cfg).forEach(function (k) { delete LG.cfg[k]; }); Object.keys(cfg).forEach(function (k) { LG.cfg[k] = cfg[k]; }); // ใช้กล่องเดิม ตัวเกมจำกล่องนี้ไว้
    LG.score = { clock: clock };
    if (!ready) {
      add('link', { rel: 'stylesheet', href: FONT }).catch(function () {}); // ไม่ได้ฟอนต์ก็เล่นได้
      ready = Promise.all(FILES.map(function (f) { return add('script', { src: DIR + f + '.js' + VER, async: false }); })).catch(function (e) { ready = null; throw e; });
    }
    return ready.then(function () { LG.words.use(cfg.words); });
  }

  /* ---------- Score Board ในเกม: เวลาน้อยอยู่บน แยกโหมด แยกชั้นเรียน ---------- */
  function row(ol, r) {
    var li = document.createElement('li'); if (!r) li.className = 'no'; else if (r.me) li.className = 'me';
    [['n', r ? r.rank : ''], ['w', r ? r.nick : ''], ['t', r ? clock(r.v) : '-']].forEach(function (x) { var s = document.createElement('span'); s.className = x[0]; s.textContent = x[1]; li.appendChild(s); });
    ol.appendChild(li);
  }
  var wait = Promise.resolve();
  var SC = {
    asks: false,
    best: function (m) { var x = env.mine(SIZE[m]); return x ? x.v : 0; },
    save: function (m, sec) { var p = env.best(SIZE[m], Math.max(5, Math.round(sec))).catch(function () { return 'บันทึกสถิติไม่สำเร็จ'; }); wait = p; return p; },
    board: function (m, el) {
      var tag = el._m = {}, say = function (t) { el.innerHTML = ''; var p = document.createElement('p'); p.className = 'none'; p.textContent = t; el.appendChild(p); };
      say('กำลังโหลด…');
      wait.then(function () { return env.top(SIZE[m]); }).then(function (r) {
        if (el._m !== tag) return; // กดสลับโหมดไปแล้ว
        if (!r.rows.length) return say('ยังไม่มีใครใน ' + r.name + ' หนีออกมาได้');
        var ol = document.createElement('ol'), me = r.rows.filter(function (x) { return x.me; })[0], l = r.rows.slice(0, TOP); ol.className = 'bd';
        for (var i = 0; i < TOP; i++) row(ol, l[i]);
        if (me && l.indexOf(me) < 0) { var g = document.createElement('li'); g.className = 'gap'; g.textContent = '⋯'; ol.appendChild(g); row(ol, me); }
        el.innerHTML = ''; el.appendChild(ol); var p = document.createElement('p'); p.textContent = 'อันดับของ ' + r.name; el.appendChild(p);
      }).catch(function () { if (el._m === tag) say('โหลด Score Board ไม่ได้ ลองใหม่'); });
    }
  };

  // ปุ่ม Back ของ Android วิธีเดียวกับ rift.js: ประวัติเรียงเป็น #/games > ตัวเกม (lift 1) > ชั้นกันหลุด (lift 2)
  // กด Back = หลุดจากชั้นกันหลุดมาที่ตัวเกม แล้วถามเกมว่ารับไว้ (หยุดเกม หรือกลับหน้าแรก) หรือออก ถ้าไม่มีชั้นกันหลุด Back จะไปที่ #/games เอง
  // Chrome ข้ามรายการที่เพิ่มโดยไม่มีการแตะจอ จึงเพิ่มตอนแตะเท่านั้น
  function level() { return (history.state && history.state.lift) || 0; }
  function afterGames() { // รายการก่อนหน้าคือหน้ารวมเกมอยู่แล้วหรือไม่ เบราว์เซอร์ที่บอกไม่ได้ถือว่าไม่ใช่
    try { return /#\/games$/.test(navigation.entries()[navigation.currentEntry.index - 1].url); } catch (e) { return false; }
  }
  function tap(e) {
    var ua = navigator.userActivation;
    if (!e.isTrusted || !quit || leaving || !env.alive() || level() === 2 || ua && !ua.isActive) return;
    if (!level()) {
      if (afterGames()) history.replaceState({ lift: 1 }, '');
      else { history.replaceState(null, '', '#/games'); history.pushState({ lift: 1 }, '', '#/game/lift'); } // เปิดเกมจากลิงก์ตรงหรือหน้าอื่น: แทรกหน้ารวมเกมไว้ข้างหลัง
    }
    history.pushState({ lift: 2 }, '');
  }
  function leave() {
    if (leaving) return;
    var n = level();
    if (n) { leaving = true; history.go(-n); } else location.hash = '#/games';
  }
  if (window.addEventListener) {
    ['pointerup', 'click', 'keydown'].forEach(function (t) { window.addEventListener(t, tap, true); });
    window.addEventListener('popstate', function () { if (quit && !leaving && env.alive() && level() === 1 && !quit.back()) leave(); });
  }

  function open() {
    if (quit) { quit(); quit = null; } leaving = false;
    env.render('<div class="u-lift" id="liftbox"><p class="u-liftm" role="status">กำลังเรียกลิฟต์…</p></div>');
    var box = document.getElementById('liftbox'), host = document.createElement('div'), sh = host.attachShadow({ mode: 'open' }), e = env;
    host.className = 'u-lifth'; box.appendChild(host);
    Promise.all([load(env.cfg), add('link', { rel: 'stylesheet', href: DIR + 'game.css' + VER }, sh)]).then(function () {
      if (!e.alive() || !box.isConnected) return;
      box.querySelector('.u-liftm').remove();
      if (e.free) { var x = document.createElement('style'); x.textContent = '[data-sc],.bb{display:none!important}'; sh.appendChild(x); } // เล่นฟรีไม่มี Score Board
      quit = window.LiftGame.mount(sh, { score: SC, who: String(e.who || '').toLowerCase(), onExit: leave });
    }).catch(function () {
      if (!box.isConnected) return;
      box.innerHTML = '<div class="u-liftm"><p>เปิดเกมไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่</p><p><button type="button" class="u-btn u-p" id="liftre">ลองใหม่</button> <a class="u-btn" href="#/games">กลับหน้าเกม</a></p></div>';
      document.getElementById('liftre').onclick = open;
    });
  }
  // ออกจากหน้าเกมด้วยปุ่มย้อนกลับ: หยุดเกมทันที เสียงจะได้ไม่ค้าง
  if (window.addEventListener) window.addEventListener('hashchange', function () { if (quit && env && !env.alive()) { quit(); quit = null; } });

  window.Games = window.Games || {};
  window.Games.lift = function (el, e) { env = e; open(); };
  window.Games.lift.ui = true;
  window.Games.lift.board = {
    note: 'เวลาตั้งแต่ชั้น 5 จนออกจากตึก เวลาน้อยอยู่บน พลาดแล้วเริ่มชั้นเดิมใหม่ เวลาเดินต่อ',
    sizes: [[1, 'โหมดเด็ก', 'หนีผีออกจากตึก'], [2, 'โหมดหลอนเต็มที่', 'หนีผีออกจากตึก']],
    cell: function (r) { return '<td class="u-r"><b>' + clock(r.v) + '</b></td>'; },
    say: function (r) { return ' ' + UI.dur(Math.round(r.v)); }
  };
  // ตรวจ data/games/lift.json ก่อนขึ้นเว็บ (check-site.js) คืนข้อความที่ผิด
  window.Games.lift.check = function (c) {
    var bad = [], N = (c.floors || []).length;
    function num(v, at) { if (typeof v === 'number') { if (!isFinite(v) || v < 0) bad.push(at + ' ต้องเป็นเลขไม่ติดลบ'); } else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { num(v[k], at + '.' + k); }); else if (v == null) bad.push(at + ' ว่าง'); }
    if (!N) bad.push('ไม่มี floors');
    var kinds = ['chase', 'pop', 'exit', 'lobby', 'shut', 'blind', 'behind', 'climb', 'child', 'crowd', 'corner', 'mirror', 'duel', 'seek'];
    ['vary', 'safe', 'rhythm', 'crack', 'pullCrack', 'rare'].forEach(function (k) { if (!c[k]) bad.push('ไม่มี ' + k); else num(c[k], k); });
    var W = [];
    (c.words || []).forEach(function (l, i) { l.forEach(function (x) { if (!/^[a-z]{3,8}$/.test(x.en || '') || !x.th || !x.icon) bad.push('words กลุ่ม ' + (i + 1) + ' ไม่ครบ: ' + x.en); W.push([x.en, i]); }); });
    if (!(c.showModes || []).length) bad.push('ไม่มี showModes');
    (c.showModes || []).forEach(function (m) {
      var M = (c.modes || {})[m]; if (!SIZE[m] || !M || !M.name) return bad.push('modes.' + m + ' ไม่มี');
      kinds.forEach(function (k) { if (!M[k]) bad.push('modes.' + m + '.' + k + ' ไม่มี'); else num(M[k], 'modes.' + m + '.' + k); });
      if (!c.safe || !c.safe[m] || !c.rhythm || !c.rhythm[m]) bad.push('safe หรือ rhythm ไม่มี ' + m);
      if (M.seek) ['hunt', 'words'].forEach(function (k) {
        var K = M.seek[k]; if (!K) { if (k === 'hunt' || M.seek.cross > 0) bad.push('modes.' + m + '.seek.' + k + ' ไม่มี'); return; }
        for (var i = 0; i < N; i++) { // แต่ละชั้นต้องมีของต่างกลุ่มพอให้หยิบ และเหลือให้สลับเล่นรอบหน้า
          var n = K.n[Math.min(i, K.n.length - 1)], len = K.len[Math.min(i, K.len.length - 1)], g = {}; W.forEach(function (x) { if (x[0].length >= len[0] && x[0].length <= len[1]) g[x[1]] = 1; });
          if (Object.keys(g).length < n * 2) bad.push('modes.' + m + '.seek.' + k + ' ชั้นที่ ' + (i + 1) + ' คำยาว ' + len.join('–') + ' ตัวมีไม่พอ');
        }
      });
    });
    return bad;
  };
})();
