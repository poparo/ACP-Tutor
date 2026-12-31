/* เกมลิฟต์หลอน: LiftGame.mount(กล่อง, { modes, onExit, score, who }) คืนฟังก์ชันสำหรับหยุดเกม
   เปิดผ่าน assets/lift.js ความยากและคำศัพท์อยู่ใน data/games/lift.json   who = ชื่อผู้เล่น ใช้แยกด่านที่เล่นค้างไว้ของแต่ละคนในเครื่องเดียวกัน
   ลำดับ: หน้าแรก > หนีผีในทางเดิน > โถงลิฟต์ > ผีในลิฟต์ > ชั้นถัดไป > ชั้น 1 วิ่งออกประตู */
(function () {
  'use strict';
  var LG = window.LiftGame, CFG = LG.cfg, A = LG.art, S = LG.snd;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('lift-' + k)); localStorage.setItem('lift-' + k, JSON.stringify(v)); } catch (e) { return null; } }

  var ICON = {
    left: '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36"/><path d="M47 23 30 40l17 17" fill="none"/></svg>',
    right: '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36"/><path d="m33 23 17 17-17 17" fill="none"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l-8 11z"/></svg>',
    shut: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5l7 7-7 7zM22 5l-7 7 7 7zM11 4h2v16h-2z"/></svg>',
    al: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3v18L5 12z"/></svg>', ar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v18l12-9z"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/></svg>',
    on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
    off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/></svg>'
  };
  // ภาพในเกมจับคู่ วาดเอง 8 ภาพ
  var PICS = [
    ['กุญแจ', '<circle cx="20" cy="32" r="12" fill="none" stroke="#a8741c" stroke-width="7"/><path d="M32 32h26M48 32v11M57 32v9" stroke="#a8741c" stroke-width="7" fill="none"/>'],
    ['เทียน', '<path d="M32 4c9 10 8 18 0 20-8-2-9-10 0-20z" fill="#e8762c"/><path d="M23 28h18v28H23z" fill="#d3c08c"/><path d="M23 28h7v20l-7-4z" fill="#a9935c"/><path d="M14 56h36v5H14z" fill="#6b4a26"/>'],
    ['พระจันทร์', '<path d="M42 6a27 27 0 1 0 16 38A23 23 0 0 1 42 6z" fill="#34508f"/>'],
    ['ดวงตา', '<path d="M3 32q29-33 58 0-29 33-58 0z" fill="#1f1a18"/><path d="M9 32q23-24 46 0-23 24-46 0z" fill="#fff"/><circle cx="32" cy="32" r="11" fill="#b52b22"/><circle cx="32" cy="32" r="5"/>'],
    ['แมงมุม', '<path d="M32 2v18M22 30 6 18M22 36H4M23 43 8 56M42 30l16-12M42 36h18M41 43l15 13" stroke="#3b2750" stroke-width="4" fill="none"/><circle cx="32" cy="40" r="14" fill="#5a3a78"/><circle cx="32" cy="25" r="8" fill="#3b2750"/>'],
    ['นาฬิกา', '<circle cx="32" cy="33" r="27" fill="#2d7f75"/><circle cx="32" cy="33" r="20" fill="#fff"/><path d="M32 19v14l10 7" stroke="#1d2a28" stroke-width="5" fill="none"/>'],
    ['ร่ม', '<path d="M4 32a28 26 0 0 1 56 0q-7-7-14 0-7-7-14 0-7-7-14 0-7-7-14 0z" fill="#c03a7c"/><path d="M32 28v26q0 7 8 5" stroke="#4a2437" stroke-width="5" fill="none"/>'],
    ['แมวดำ', '<path d="M10 6l13 11h18L54 6v28c0 15-10 25-22 25S10 49 10 34z" fill="#26262b"/><ellipse cx="22" cy="32" rx="5" ry="7" fill="#e6c22e"/><ellipse cx="42" cy="32" rx="5" ry="7" fill="#e6c22e"/><path d="M28 43h8l-4 5z" fill="#e58a8a"/>']
  ];

  var GHOSTS = {
    blind:  { name: 'ผีตาบอด', rule: 'มันมองไม่เห็น แต่ได้ยินทุกอย่าง ห้ามแตะจอจนกว่าไฟจะกลับมาติด', tip: 'ปล่อยมือจากจอ ไม่ว่าจะมีปุ่มอะไรขึ้นมาล่อ' },
    behind: { name: 'ผีข้างหลัง', rule: 'มันเรียกและดึงหน้าเรา ห้ามหันไปมอง กดลูกศรฝั่งตรงข้ามกับที่โดนดึง', tip: 'ดูเข็มให้อยู่ช่องสีเขียว และอย่ากดปุ่มหันไปมอง' },
    climb:  { name: 'ผีปีนลิฟต์', rule: 'มันเกาะประตูไว้ไม่ให้ปิด แตะมือมันให้หลุดทีละข้าง ประตูจะค่อยๆ ปิด', tip: 'มือยิ่งเยอะยิ่งง้างแรง แกะข้างที่เพิ่งโผล่ทันที' },
    child:  { name: 'ผีเด็กเล่นปุ่ม', rule: 'มันสลับปุ่มลิฟต์เล่น กดเลข 1 ขึ้นไปเรียงตามลำดับให้ครบ', tip: 'กดผิดเวลาจะหาย มองหาเลขถัดไปไว้ก่อน' },
    crowd:  { name: 'ผีแอบขึ้นลิฟต์', rule: 'ลิฟต์หนักเกิน เลือกไล่ผีลงให้น้ำหนักพอดี ก่อนสายลิฟต์ขาด', tip: 'บวกเลขบนตัวผีให้เท่ากับน้ำหนักที่เกินพอดี' },
    corner: { name: 'ผีมุมลิฟต์', rule: 'มันเดินเข้ามาทีละก้าว คิดเลขใส่รหัสเปิดประตูให้ทัน', tip: 'ตอบผิดมันจะก้าวเร็วขึ้น คิดให้ชัวร์ก่อนกด' },
    mirror: { name: 'ผีกระจก', rule: 'มันกำลังออกมาจากกระจก จับคู่ภาพให้ครบก่อนหมดเวลา', tip: 'จำตำแหน่งภาพที่เปิดแล้ว ไม่ต้องรีบเปิดมั่ว' },
    duel:   { name: 'ผีนักจับคู่', rule: 'ผลัดกันเปิดภาพกับมัน เปิดผิดบ่อยมือเราจะซีดลง ซีดหมดเมื่อไรเรากลายเป็นผี', tip: 'จำภาพที่ผีเปิดด้วย' },
    seek:   { name: 'ผีหาของ', rule: 'มันทำของหาย หาคำภาษาอังกฤษของทุกชิ้นให้ครบก่อนหมดเวลา ไม่งั้นมันเอาเราไปแทน', tip: 'ดูรูปแล้วนึกคำอังกฤษให้ออกก่อน ค่อยหาตัวอักษรตัวแรก' }
  };

  LG.mount = function (host, opt) {
    opt = opt || {}; var RUN = 'run' + (opt.who ? '-' + opt.who : ''), SC = opt.score, clock = LG.score.clock; // SC = สกอร์บอร์ด ดูคำสั่งที่ใช้ใน assets/lift.js
    var modes = (opt.modes || CFG.showModes).filter(function (m) { return CFG.modes[m]; });
    var el = document.createElement('div'); el.className = 'lg'; host.appendChild(el);
    el.innerHTML = '<canvas aria-hidden="true"></canvas><div class="hud"><span class="led" hidden></span><button type="button" class="out" data-out hidden>ออกจากเกม</button><button type="button" class="ib" data-home aria-label="กลับหน้าแรก" hidden>' + ICON.home + '</button><button type="button" class="ib" data-mute></button></div><div class="ui"></div><div class="fade"></div>';
    var cv = el.querySelector('canvas'), c = cv.getContext('2d'), ui = el.querySelector('.ui'), led = el.querySelector('.led'), fade = el.querySelector('.fade'), home = el.querySelector('[data-home]'), mute = el.querySelector('[data-mute]'), out = el.querySelector('[data-out]'), hud0 = el.querySelector('.hud');
    var W = 0, H = 0, raf = 0, last = 0, time = 0, st = null, jobs = [], shake = 0, fadeV = 1, fadeTo = 0, dead = false, halt = false; // halt = หยุดเกมอยู่
    var run = { mode: modes[0], i: 0, deaths: 0, sec: 0, seen: [] }, sought = [];
    function M() { return CFG.modes[run.mode]; }
    function lv(a) { return a[Math.min(run.i, a.length - 1)]; }

    function size() { var r = el.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0); if (st && st.size) st.size(); if (halt) paint(0); }
    function after(s, f) { jobs.push({ t: s, f: f }); }
    function go(next) { jobs = []; ui.innerHTML = ''; el.onpointerdown = null; st = next; if (st.enter) st.enter(); if (st.size) st.size(); }
    function cut(f) { fadeTo = 1; after(.4, function () { fadeV = 1; fadeTo = 0; f(); }); }
    function html(s) { ui.innerHTML = s; }
    function $(s) { return ui.querySelector(s); }
    function each(s, f) { [].forEach.call(ui.querySelectorAll(s), f); }
    function press(b, f) { if (!b) return; b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); f(b, e); }); b.addEventListener('click', function (e) { if (e.detail === 0) f(b, e); }); } // แตะแล้วติดทันที คีย์บอร์ดก็ใช้ได้
    function say(t) { var d = $('.say'); if (!d) { d = document.createElement('div'); d.className = 'say'; d.setAttribute('role', 'status'); ui.appendChild(d); } d.style.top = st && st.sayY ? st.sayY() + 'px' : ''; d.textContent = t || ''; } // แต่ละฉากกำหนดที่วางข้อความเองได้
    function floor() { return CFG.floors[run.i] || 1; }
    function hud(v, first) { led.hidden = home.hidden = !v; out.hidden = !first || !opt.onExit; led.textContent = 'ชั้น ' + floor(); }

    // เล่นค้างไว้ถึงชั้นไหน จำไว้ในเครื่องนี้เท่านั้น
    function fresh(m) { S.init(); run = { mode: m, i: 0, deaths: 0, sec: 0, seen: [] }; S.mode(m); cut(warm); }
    function saved() { var r = store(RUN); return r && modes.indexOf(r.mode) >= 0 && r.i >= 0 && r.i <= CFG.floors.length && Array.isArray(r.seen) ? { mode: r.mode, i: r.i | 0, deaths: r.deaths | 0, sec: +r.sec || 0, seen: r.seen } : null; }
    function resume(r) { run = r; S.mode(run.mode); cut(warm); }

    /* ---------- หน้าแรก ---------- */
    function title() {
      hud(false, true); S.ambient(.4);
      go({ name: 'title',
        enter: function () {
          var r0 = saved(); if (r0 && !r0.i) r0 = null;
          html('<div class="scr over"><h1>ลิฟต์หลอน</h1><p>หนีผีให้ถึงลิฟต์ ระวังตัวที่เปิดมาแล้วไม่มีลิฟต์ ลงไปให้ถึงชั้น 1</p><div class="modes">' + modes.map(function (m) {
            return '<button type="button" class="btn ' + (m === 'kid' ? 'b2' : '') + '" data-m="' + m + '">' + CFG.modes[m].name + '<small>' + (SC.best(m) ? 'หนีออกได้เร็วสุด ' + clock(SC.best(m)) : m === 'kid' ? 'ลุ้นๆ ตกใจนิดๆ' : 'ผีโผล่ใส่หน้า เสียงดัง') + '</small></button>'; }).join('') + (r0 ? '<button type="button" class="btn b3" data-r>เล่นต่อ ชั้น ' + (CFG.floors[r0.i] || 1) + ' (' + CFG.modes[r0.mode].name + ')</button>' : '') + '<button type="button" class="btn b3" data-sc>สกอร์บอร์ด</button></div></div>'); $('[data-sc]').onclick = function () { S.init(); cut(function () { scores(modes[0]); }); };
          if (r0) $('[data-r]').onclick = function () { S.init(); if (r0.mode === 'full') warn(function () { resume(r0); }); else resume(r0); };
          each('[data-m]', function (b) { b.onclick = function () { S.init(); if (b.dataset.m === 'full') warn(function () { fresh('full'); }); else fresh(b.dataset.m); }; });
        },
        draw: function () {
          var m = modes[0], K = A.cam(W, H), op = .34 + .1 * Math.sin(time * .5); // ผีโหมดเต็มไม่โผล่ที่หน้าแรก เพราะเด็กเห็นหน้านี้ด้วย
          A.corridor(c, W, H, { mode: m, dist: 0, len: K.stop, t: time, open: [0, op, 0] });
          var r = A.liftRects(W, H)[1], gw = r.w * op; c.save(); c.beginPath(); c.rect(r.x + r.w / 2 - gw / 2, r.y, gw, r.h); c.clip(); A.ghost(c, 'behind', m, r.x + r.w / 2 + Math.sin(time * .7) * 7, r.y + r.h, r.h * .9); c.restore();
        }
      });
    }

    /* ---------- สกอร์บอร์ด ---------- */
    function scores(m) {
      go({ name: 'board',
        enter: function () {
          hud(false); html('<div class="scr over bdw"><div class="ba"><h2>สกอร์บอร์ด</h2><p>เวลาตั้งแต่ชั้น 5 จนออกจากตึก</p>' + (modes.length > 1 ? '<div class="tabs">' + modes.map(function (k) { return '<button type="button" data-k="' + k + '">' + CFG.modes[k].name + '</button>'; }).join('') + '</div>' : '') + '</div><div class="bb"></div><div class="bc"><button type="button" class="btn b3" data-quit>กลับหน้าแรก</button></div></div>');
          function show() { each('[data-k]', function (b) { b.setAttribute('aria-pressed', b.dataset.k === m); }); SC.board(m, $('.bb')); }
          each('[data-k]', function (b) { b.onclick = function () { m = b.dataset.k; S.play('tap'); show(); }; }); $('[data-quit]').onclick = function () { cut(title); }; show();
        },
        draw: function () { A.corridor(c, W, H, { mode: modes[0], dist: 0, len: A.cam(W, H).stop, t: time, open: [0, 0, 0], light: .7 }); }
      });
    }

    // คำเตือนก่อนเข้าโหมดหลอนเต็มที่
    function warn(yes) {
      cut(function () { go({ name: 'warn', enter: function () {
        hud(false); html('<div class="scr mid"><h2>เตือนก่อนเล่น</h2><p class="rl">โหมดนี้มีหน้าผีน่ากลัวโผล่ใส่จอไม่ทันตั้งตัว และเสียงดังกะทันหัน</p><p>ไม่เหมาะกับเด็กเล็กหรือคนขวัญอ่อน</p><button type="button" class="btn" data-yes>รับได้ เข้าเลย</button>' + (modes.indexOf('kid') >= 0 ? '<button type="button" class="btn b2" data-kid>เล่นโหมดเด็กแทน</button>' : '') + '<button type="button" class="btn b3" data-quit>กลับหน้าแรก</button></div>');
        $('[data-yes]').onclick = yes; if ($('[data-kid]')) $('[data-kid]').onclick = function () { fresh('kid'); }; $('[data-quit]').onclick = function () { cut(title); };
      }, draw: function () { c.fillStyle = '#0b1312'; c.fillRect(0, 0, W, H); } }); });
    }

    // วาดหน้าผีเก็บไว้ก่อน จะได้ไม่กระตุกตอนเล่น
    function warm() {
      var kid = run.mode === 'kid', l = ['chaser'].concat(Object.keys(GHOSTS), 'me', 'back'), i = 0;
      go({ name: 'warm',
        enter: function () { hud(false); html('<div class="scr mid"><p class="rl">' + (kid ? 'ผีกำลังเข้าที่ซ่อน' : 'กำลังดับไฟทั้งตึก') + '</p><div class="bar" style="width:min(70%,260px)"><i></i></div></div>'); bar(0); if (!kid) S.play('light'); },
        update: function () { if (i > l.length) return; if (i === l.length) { i++; return cut(chase); } var k = l[i++]; if (k === 'back') A.sprite('corner', run.mode, true); else A.sprite(k, run.mode); bar(i / l.length); },
        draw: function () { c.fillStyle = kid ? '#0f3a35' : '#020404'; c.fillRect(0, 0, W, H); } });
    }

    /* ---------- สุ่มแต่ละชั้น ---------- */
    var EVENTS = { dark: 'ไฟดับทั้งชั้น', fog: 'หมอกลงทั้งชั้น', long: 'ทางเดินยาวผิดปกติ', doors: 'ใครเปิดประตูไว้ทุกบาน', red: 'ไฟฉุกเฉินติดทั้งชั้น' }, memo = null;
    function one(l, not) { var a = l.filter(function (x) { return !not || not.indexOf(x) < 0; }); if (!a.length) a = l; return a[rnd(0, a.length - 1)]; }
    function roll() { // แผนของชั้นนี้ ไม่ซ้ำกับครั้งก่อนที่ชั้นเดิม และไม่ซ้ำกับชั้นที่เพิ่งผ่านมา
      var V = CFG.vary, key = run.mode + run.i; if (!memo) memo = store('last'); if (!memo || typeof memo !== 'object') memo = {};
      var a = memo[key] || {}, b = memo.prev || {}, bag = [];
      Object.keys(V.events).forEach(function (k) { if (k !== 'none' && (k === a.event || k === b.event)) return; for (var i = 0; i < V.events[k]; i++) bag.push(k); });
      var p = { event: bag.length ? one(bag) : 'none', tint: one(V.tints, [a.tint, b.tint]), pattern: one(V.patterns, [a.pattern, b.pattern]), chaser: one(V.chasers, [a.chaser, b.chaser]), kinds: shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 3), seed: rnd(0, 99) };
      memo[key] = memo.prev = p; store('last', memo); p.pal = null; return p;
    }
    // ลายของขวางทาง: คืน [ช่องที่ถูกขวาง, ระยะห่างถึงชิ้นถัดไป (เท่าของปกติ)] เหลือช่องว่างอย่างน้อย 1 ช่องเสมอ
    function layer(name, two) {
      var n = 0, free = 0, way = Math.random() < .5 ? 1 : -1;
      function any() { return [rnd(-1, 1)]; }
      return {
        mix: function () { return [shuffle([-1, 0, 1]).slice(0, Math.random() < two ? 2 : 1), .88 + Math.random() * .24]; },
        zigzag: function () { var was = free; free += way; if (Math.abs(free) === 1) way = -way; return [Math.random() < Math.max(two, .15) ? [-1, 0, 1].filter(function (l) { return l !== free; }) : [was], 1]; },
        single: function () { return [any(), .76]; },
        waves: function () { return [any(), ++n % 3 ? .76 : 1.6]; },
        middle: function () { n++; var s = Math.random() < .5 ? 1 : -1; return [n % 3 ? (Math.random() < two ? [0, s] : [0]) : [s], .95]; }
      }[name];
    }

    // จังหวะของขวาง: สุ่มสลับช่วงถี่ ช่วงปกติ ช่วงโล่ง ยาวไม่เท่ากัน คืนตัวคูณระยะห่างของแถวถัดไป
    function rhythm(R) {
      var k = '', left = 0; return function () { if (left < 1) { k = one(Object.keys(R), [k]); left = rnd(R[k][1], R[k][2]); } left--; return R[k][0] * (.92 + Math.random() * .16); };
    }

    /* ---------- หนีผีในทางเดิน ---------- */
    function chase() {
      var last1 = run.i >= CFG.floors.length, N = roll(), ev = N.event, C = M().chase, X = M().exit, J = M().pop, sec = (last1 ? X.sec : lv(C.sec)) * (ev === 'long' ? CFG.vary.longX : .88 + Math.random() * .24), sp = last1 ? X.speed : lv(C.speed), every = last1 ? X.every : lv(C.every), two = last1 ? X.two : lv(C.two);
      var stop = A.cam(W, H).stop, L = sec * sp + stop, objs = [], d, lane = 0, camX = 0, dist = 0, gap = 1, slow = 0, stepT = 0, peek = null, over = false, hits = 0, lay = layer(N.pattern, two), pal = N.pal = A.paint(run.mode, N.tint, ev);
      // ระยะห่างแต่ละแถวอย่างน้อย safe วินาที ถ้าต้องข้าม 2 ช่องจะเว้นให้มากกว่า จะได้หลบทันเสมอไม่ว่ายืนช่องไหน
      var safe = CFG.safe[run.mode], free = [-1, 0, 1], was = 0, beat = rhythm(CFG.rhythm[run.mode]);
      for (d = sp * 2.2; ;) {
        var o = lay(), now = [-1, 0, 1].filter(function (l) { return o[0].indexOf(l) < 0; }), far = Math.max.apply(0, free.map(function (a) { return Math.min.apply(0, now.map(function (b) { return Math.abs(a - b); })); }));
        if (was) d += sp * Math.max(every * was * beat(), far > 1 ? safe[1] : safe[0]); if (d >= L - stop - sp * .9) break;
        objs.push({ d: d, lanes: o[0], kind: o[0].map(function () { return one(N.kinds); }) }); free = now; was = o[1];
      }
      if (run.mode === 'full' || Math.random() < .5) peek = { i: Math.round(L * (.4 + Math.random() * .3) / 4) * 4, side: 0 };
      // ผีโผล่ระหว่างวิ่ง ช่วงนั้นเอาของขวางออก จะได้ไม่ชนเพราะมองไม่เห็น
      function way(k) { return k === 'face' || k === 'dark' ? 'mid' : k; }
      var pops = [], np = one(J.many), kinds = J.kinds.filter(function (k) { return k !== 'dark' || !/dark|fog/.test(ev); });
      for (var i = 0; i < np; i++) { var at = np < 2 ? .16 + Math.random() * .7 : i ? .6 + Math.random() * .26 : .16 + Math.random() * .26, w = one(kinds.map(way).filter(function (x, j, l) { return l.indexOf(x) === j; }), [memo.way]), k = one(kinds.filter(function (x) { return way(x) === w; })); memo.way = w; pops.push({ d: at * (L - stop), kind: k, who: one(['chaser', 'blind', 'climb', 'child', 'corner', 'mirror', 'crowd']), side: Math.random() < .5 ? -1 : 1, t: -1, hit: 0 }); }
      pops.forEach(function (p) { objs = objs.filter(function (o) { return o.d < p.d - .3 || o.d > p.d + sp * (J.sec + J.clear); }); });
      hud(true); save();
      function move(v) { if (!over) { lane = clamp(lane + v, -1, 1); S.play('tap'); } }
      go({ name: 'chase', final: last1, plan: N, sayY: function () { return 72 + Math.min(56, H * .085) * 1.6; }, info: function () { return { lane: lane, dist: dist, objs: objs, gap: gap, speed: sp, hits: hits, pops: pops, len: L }; },
        enter: function () {
          html('<div><button type="button" class="zone" aria-label="หลบซ้าย">' + ICON.left + '</button><button type="button" class="zone" aria-label="หลบขวา">' + ICON.right + '</button></div>');
          var z = ui.querySelectorAll('.zone'); press(z[0], function () { move(-1); }); press(z[1], function () { move(1); });
          var l = []; if (last1) l.push('ชั้น 1 แล้ว วิ่งไปที่แสง'); else if (!run.i) l.push('หนี! แตะซ้ายขวาเพื่อหลบของ'); if (EVENTS[ev]) l.push(EVENTS[ev]); if (!l.length) l.push('หนี!');
          say(l[0]); if (l[1]) after(2.4, function () { say(l[1]); }); after(l[1] ? 4.4 : 2.4, function () { say(''); });
        },
        key: function (k) { if (k === 'ArrowLeft') move(-1); if (k === 'ArrowRight') move(1); },
        update: function (dt) {
          run.sec += dt; slow = Math.max(0, slow - dt); var v = sp * (slow ? .45 : 1), rest = L - stop - dist; if (rest < 2.5) v *= clamp(rest / 2.5, .18, 1);
          var was = dist; dist += v * dt; camX += (lane * .62 - camX) * Math.min(1, dt * 13); gap = Math.min(1, gap + C.heal * dt); stepT -= dt * v; if (stepT < 0) { stepT = 1.6; S.play('step'); }
          objs.forEach(function (o) { if (over || o.done || o.d - was < .5 || o.d - dist > .62) return; o.done = true; if (o.lanes.some(function (l) { return Math.abs(l * .62 - camX) < .34; })) { hits++; gap -= C.hit; slow = .55; shake = 1; S.play('crash'); o.d = -9; if (gap > 0) { say(hits >= M().lobby.many && !last1 ? 'มันอยู่ข้างหลังแล้ว!' : 'มันใกล้เข้ามาแล้ว'); after(1, function () { say(''); }); } } });
          pops.forEach(function (p) {
            if (p.t < 0) { if (dist < p.d) return; p.t = 0; if (p.kind === 'dark') S.play('light'); if (p.kind === 'hands') { p.side = Math.random() < .5 ? -1 : 1; p.i = Math.ceil(dist + 2.6); while ((p.i + (p.side > 0 ? 2 : 0)) % 4) p.i++; peek = null; } } else p.t += dt;
            if (p.hit) return; var now = p.kind === 'dark' ? p.t > .45 : p.kind === 'hands' ? p.i + .5 - dist < 3.4 : true; if (now) { p.hit = 1; p.h = 0; S.play(run.mode === 'kid' ? 'peek' : 'sting'); if (!calm) { if (run.mode === 'full') shake = Math.max(shake, .5); if (navigator.vibrate) try { navigator.vibrate(run.mode === 'kid' ? 25 : 70); } catch (e) {} } }
          });
          pops.forEach(function (p) { if (p.hit) p.h += dt; });
          S.ambient(.5 + (1 - gap) * .4);
          if (gap <= 0 && !over) { over = true; return lose(N.chaser, 'ผีตามทัน', 'หลบของที่ขวางทาง ชนบ่อยแล้วผีจะเข้ามาใกล้'); }
          if (dist >= L - stop - .03 && !over) { over = true; if (last1) { S.play('win'); cut(win); } else go(lobby(hits, N)); }
        },
        draw: function (dt) {
          var bob = calm ? 0 : Math.sin(dist * 2.1) * 4, danger = 1 - gap, bt = S.heart(danger, dt), lamp = 1, dim = /dark|fog/.test(ev);
          pops.forEach(function (p) { if (p.kind === 'dark' && p.t >= 0 && p.t < .5) lamp = .06; });
          A.corridor(c, W, H, { mode: run.mode, pal: pal, seed: N.seed, view: dim ? Math.max(9, sp * CFG.vary.sight) : 0, lamps: ev === 'dark' ? 0 : 1, doors: ev === 'doors', dist: dist, len: L, camX: camX, t: time, objs: objs, shy: bob, light: lamp, end: last1 ? 'exit' : 'lift', peek: peek && dist > peek.i - 9 ? peek : null });
          pops.forEach(function (p) { if (p.hit) jump(p, J.sec, dist, camX); });
          vignette(danger * .8 + bt * .16);
          var r = Math.min(56, H * .085), x = W / 2, y = 64 + r * .55; ring(x, y, r); // กระจกนูนมุมทางเดิน เห็นผีที่ตามหลังมา
          c.fillStyle = A.mix(pal.up, pal.dark, .35); c.fillRect(x - r, y - r, r * 2, r * 2); c.fillStyle = A.mix(pal.low, pal.dark, .3); c.fillRect(x - r, y, r * 2, r); A.quad(c, [x - r, y + r, x + r, y + r, x + r * .22, y + r * .12, x - r * .22, y + r * .12], A.mix(pal.fa, pal.dark, .3)); A.oval(c, x, y - r * .06, r * .24, r * .24, A.mix(pal.dark, pal.dark, 0));
          A.ghost(c, N.chaser, run.mode, x + Math.sin(dist * 1.6) * r * .1, y + r * (.32 + danger * 1.25), r * (.55 + danger * 2.1) * 1.35); c.restore();
        }
      });
    }
    function ring(x, y, r) { c.save(); c.beginPath(); c.arc(x, y, r + 6, 0, 7); c.fillStyle = '#c99b52'; c.fill(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); }

    // วาดผีที่โผล่ระหว่างวิ่ง p.h = โผล่มาแล้วกี่วินาที
    function jump(p, len, dist, camX) {
      var q = p.h, out = clamp((len - q) / .22, 0, 1); if (q >= len && p.kind !== 'hands') return;
      if (p.kind === 'face') {
        var z = q < .12 ? .3 + q / .12 * .8 : 1.1 + q * .16, b = Math.min(W * 1.05, H * .62), j = calm ? 0 : Math.max(0, .5 - q) * 16;
        c.fillStyle = 'rgba(0,0,0,' + .82 * Math.min(1, q / .08) * out + ')'; c.fillRect(0, 0, W, H); A.face(c, p.who, 'full', W / 2 + Math.sin(q * 60) * j, H * .5 + Math.cos(q * 53) * j, b * z, { a: out, r: p.side * .12 });
      } else if (p.kind === 'top' || p.kind === 'low') { // ห้อยหัวลงมาจากเพดาน หรือปีนขึ้นมาจากขอบล่าง
        var up = p.kind === 'top', B = Math.min(W * .98, H * .56), v = calm ? 1 : Math.min(1, q / .13), v2 = v < 1 ? v * 1.12 : 1 + .12 * Math.exp(-(q - .13) * 9) * Math.cos((q - .13) * 26), in2 = v2 - (1 - out) * 1.2, sw = calm ? 0 : Math.sin(q * 9) * .07, X = W * (.5 + p.side * .05) + (calm ? 0 : Math.sin(q * 47) * Math.max(0, .5 - q) * 14);
        var Y = up ? -B * .55 + in2 * (H * .5 + B * .55) : H + B * .55 - in2 * (H * .36 + B * .55), gr = c.createLinearGradient(0, up ? 0 : H, 0, up ? H : 0), al = .9 * Math.min(1, q / .08) * out; gr.addColorStop(0, 'rgba(0,0,0,' + al + ')'); gr.addColorStop(.55, 'rgba(0,0,0,' + al * .75 + ')'); gr.addColorStop(1, 'rgba(0,0,0,' + al * .2 + ')'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
        if (up) [['#0d1110', .34], ['#3b4540', .24]].forEach(function (k) { A.line(c, [X, -20, X + sw * 60, Y * .45, X, Y - B * .2], B * k[1], k[0]); }); // คอยาวห้อยลงมา
        A.face(c, p.who, 'full', X, Y, B, { a: 1, r: (up ? Math.PI : 0) + sw });
        [-1, 1].forEach(function (s) { // มือเกาะขอบจอข้างที่โผล่มา
          var e0 = up ? 0 : H, dr = up ? 1 : -1, hx = W / 2 + s * W * .38, hy = e0 + dr * B * (.3 * Math.max(0, in2)), th = B * .066;
          [['#0d1110', 1.5], ['#5d6963', 1]].forEach(function (k) { A.line(c, [hx + s * W * .06, e0 - dr * 30, hx, hy], th * k[1], k[0]); for (var f = -1.5; f < 2; f++) A.line(c, [hx, hy, hx + f * th * .8, hy + dr * th * 1.3, hx + f * th * 1.05 - s * th * .2, hy + dr * th * (2.5 - Math.abs(f) * .3)], th * k[1] * .46, k[0]); });
          for (var n = -1.5; n < 2; n++) { var nx = hx + n * th * 1.05 - s * th * .2, ny = hy + dr * th * (2.5 - Math.abs(n) * .3); A.line(c, [nx, ny, nx + n * th * .1, ny + dr * th * .5], th * .24, '#15110e'); } // เล็บ
        });
      } else if (p.kind === 'dark') { // ไฟกลับมา ผียืนอยู่ตรงหน้า
        var hh = H * (.98 + q * .3); A.ghost(c, p.who, 'full', W / 2 - camX * W * .1, H * .5 + hh * .62, hh, { a: clamp((len - q) / .3, 0, 1) });
      } else if (p.kind === 'hands') {
        var K = A.cam(W, H), zz = p.i + .5 - dist; if (zz < .3) return; var u = K.f / zz, s = p.side, e = ease(q / .16), x0 = K.x + (s * .985 - camX) * u;
        for (var i = 0; i < 6; i++) {
          var y0 = K.y + (-.42 + i * .22) * u, rch = (.5 + .16 * Math.sin(i * 2.4 + p.d)) * e * u, wb = Math.sin(time * 13 + i * 1.9) * .035 * u, x1 = x0 - s * rch * .55, y1 = y0 - .05 * u + wb, x2 = x0 - s * rch, y2 = y0 + .04 * u - wb * 1.4;
          [['#0d1110', .075], ['#77837b', .052]].forEach(function (k) {
            A.line(c, [x0 + s * .1 * u, y0, x1, y1, x2, y2], k[1] * u, k[0]);
            for (var f = -1.5; f < 2; f++) A.line(c, [x2, y2, x2 - s * .07 * u, y2 + f * .034 * u, x2 - s * .13 * u, y2 + (f * .042 + .03) * u], k[1] * u * .42, k[0]);
          });
        }
      } else { // โหมดเด็ก จ๊ะเอ๋
        var t = clamp(q / .3, 0, 1), y = (1 - Math.pow(1 - t, 3) * Math.cos(t * 5)) * ease(out * 1.2), h = Math.min(W * .62, H * .36), side = p.kind === 'side';
        A.face(c, p.who, 'kid', side ? W / 2 + p.side * W * (.78 - .42 * y) : W / 2, side ? H * .56 : H * (1.25 - .5 * y), h, { r: side ? -p.side * .34 : Math.sin(q * 8) * .08 });
        c.globalAlpha = out; c.font = '700 ' + Math.min(52, W * .13) + 'px "Bai Jamjuree",sans-serif'; c.textAlign = 'center'; c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = '#10302c'; c.strokeText('จ๊ะเอ๋!', side ? W / 2 - p.side * W * .16 : W / 2, H * .42); c.fillStyle = '#fbeecb'; c.fillText('จ๊ะเอ๋!', side ? W / 2 - p.side * W * .16 : W / 2, H * .42); c.globalAlpha = 1;
      }
    }
    function vignette(v) { if (v <= .01) return; var g = c.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .28, W / 2, H * .5, Math.max(W, H) * .68); g.addColorStop(0, 'rgba(60,4,4,0)'); g.addColorStop(1, 'rgba(70,4,4,' + Math.min(.92, v) + ')'); c.fillStyle = g; c.fillRect(0, 0, W, H); }

    /* ---------- โถงลิฟต์ ---------- */
    function lobby(hits, N) {
      var B = M().lobby, open = [0, 0, 0], want = [0, 0, 0], empty = [false, false, false], phase = 'call', zoom = 0, zi = -1, stop = A.cam(W, H).stop, sx = 0, count = 0, now = null;
      // ผีไล่ตามมา p = 0 สุดทางเดิน ถึง 1 ถึงตัว  ชนของครบ many ครั้ง ผีจะประชิดมาตั้งแต่แรก
      var many = hits >= B.many, p = many ? .7 : .04 + .3 * hits / B.many, rate = (1 - p) / (many ? B.nearCall : B.callLimit), stepT = 0, lamps = 4, pal = N.pal, taps = 0, glass = null;
      function place() { stop = A.cam(W, H).stop; var r = A.liftRects(W, H); each('.hit', function (b, i) { b.style.cssText = 'left:' + r[i].x + 'px;top:' + r[i].y + 'px;width:' + r[i].w + 'px;height:' + r[i].h + 'px'; }); }
      // ผีคนละตัวในลิฟต์ 3 ตัว สุ่มล้วน แค่ไม่ให้เรียงเหมือนครั้งก่อนที่ชั้นเดิม
      var pool = Object.keys(GHOSTS).filter(function (k) { return !CFG.noRepeatGhost || run.seen.indexOf(k) < 0; }); if (pool.length < 3) pool = Object.keys(GHOSTS); pool = pool.filter(function (k) { return pool.length < 5 || CFG.rare[k] == null || Math.random() < CFG.rare[k]; });
      var who, key = 'in' + run.mode + run.i, g = 0; do who = shuffle(pool).slice(0, 3); while (who.join() === memo[key] && g++ < 20); memo[key] = who.join();
      // การเปิดแต่ละรอบ: one0 เปิดตัวเดียวเป็นปล่องเปล่า, one1 ตัวเดียวมีลิฟต์, two1 เปิดคู่มีลิฟต์ตัวเดียว, two2 เปิดคู่มีลิฟต์ทั้งคู่
      function deal(not) {
        var bag = []; Object.keys(B.opens).forEach(function (k) { if (not.indexOf(k) < 0) for (var i = 0; i < B.opens[k]; i++) bag.push(k); });
        var k = one(bag.length ? bag : ['two1']), l = shuffle([0, 1, 2]).slice(0, k[0] === 'o' ? 1 : 2);
        return { kind: k, lifts: l, empty: k === 'one0' || k === 'two1' ? l[0] : -1, stay: B.stay[0] + Math.random() * (B.stay[1] - B.stay[0]), wide: .64 + Math.random() * .36 };
      }
      // รอบแรกไม่ซ้ำแบบกับโถงก่อนหน้า และปล่องเปล่าตัวเดียวมาติดกันได้ไม่เกิน maxEmpty รอบ
      var seq = [deal([memo.open])], real = 0, t1 = B.first; memo.open = seq[0].kind; store('last', memo);
      while (seq[real].kind === 'one0') { t1 += seq[real].stay + B.pause; seq.push(deal(++real >= B.maxEmpty ? ['one0'] : [])); }
      // ชนน้อย: ผีถึงตัวหลังรอบแรกที่มีลิฟต์จริงเปิดจนครบเวลาเสมอ  ชนเยอะ: ถึงก่อนรอบที่สอง ถ้ารอบแรกเป็นปล่องเปล่าจึงไม่มีทางรอด
      var arrive = many ? B.first + Math.min(B.near, seq[0].stay + B.pause - .25) : Math.max(B.reach, t1 + seq[real].stay + .5);
      function opening() {
        if (zi >= 0) return; now = seq[count] || deal([now.kind]); count++; empty = [0, 1, 2].map(function (i) { return i === now.empty; });
        now.lifts.forEach(function (i) { want[i] = now.wide; }); phase = 'open'; S.play('ding'); S.play('door'); say(now.lifts.length > 1 ? 'เลือกตัวไหน' : 'เข้าหรือรอ'); after(1.3, function () { say(''); });
        after(now.stay, function () { if (zi >= 0) return; want = [0, 0, 0]; phase = 'wait'; S.play('door'); after(B.pause, opening); });
      }
      function crack(e) { // กดรัวมากๆ จอแตกจากจุดที่นิ้วแตะ แค่ภาพทับ ไม่บังปุ่ม
        var K = CFG.crack, n = ++taps - K.from, s = n / K.every + 1; if (n < 0 || n % K.every || s > K.max) return;
        var r = el.getBoundingClientRect(), x = e && e.clientX ? e.clientX - r.left : W / 2, y = e && e.clientY ? e.clientY - r.top : H * .84;
        glass = glass || LG.glass(ui, W, H, cv.width / W, run.mode === 'kid'); glass.hit(x, y, s); S.play('glass', s); shake = Math.max(shake, .32);
      }
      function enter(i) { // เข้าได้ทันทีที่ประตูเริ่มแง้ม
        if (zi >= 0) return; if (!want[i]) { S.play('bad'); say('ประตูปิดอยู่'); after(.8, function () { if (zi < 0) say(''); }); return; }
        zi = i; say(''); if (glass) { glass.clear(); glass = null; } S.play('step'); each('button', function (b) { b.disabled = true; });
        if (empty[i]) after(.55, function () { go(fall(i + 1)); }); else cut(function () { go(shut(who[i], p, hits, N)); });
      }
      return { name: 'lobby', plan: N, sayY: function () { return A.liftRects(W, H)[0].y + 12; }, info: function () { return { phase: phase, now: now, count: count, seq: seq, who: who, p: p, many: many, hits: hits, arrive: arrive }; }, size: place,
        enter: function () {
          html([1, 2, 3].map(function (n) { return '<button type="button" class="hit" aria-label="ลิฟต์ตัวที่ ' + n + '"></button>'; }).join('') + '<button type="button" class="call"><i>' + ICON.down + '</i>เรียกลิฟต์</button>');
          each('.hit', function (b, i) { press(b, function () { enter(i); }); });
          if (many) say('มันอยู่ข้างหลังแล้ว!'); else if (!run.told) say('ดูในกระจก ผีกำลังตามมา'); run.told = 1;
          press($('.call'), function (b, e) { // กดรัวได้ มีไฟมีเสียง แต่ลิฟต์มาเร็วเท่าเดิม
            if (zi >= 0) return; crack(e); S.play('tap'); shake = Math.max(shake, .14); b.classList.add('on');
            if (phase !== 'call') return; phase = 'wait'; say(''); after(B.first, opening); rate = (1 - p) / arrive;
          });
        },
        update: function (dt) {
          run.sec += dt; for (var i = 0; i < 3; i++) open[i] += clamp(want[i] - open[i], -dt * 2.2, dt * CFG.doorSpeed);
          if (zi >= 0) { zoom = Math.min(1, zoom + dt * 1.7); return; }
          p += rate * dt; stepT -= dt; if (stepT < 0) { stepT = 1.05 - .65 * p; S.play('near', p); } var n = Math.ceil((1 - p) * 4); if (n < lamps) { lamps = n; S.play('light'); }
          if (p >= 1) { zi = 9; if (many) lose(N.chaser, 'ชนเยอะไป ผีเลยตามทัน', 'ชั้นนี้ชนไป ' + hits + ' ครั้ง ชนไม่เกิน ' + (B.many - 1) + ' ครั้งจะรอลิฟต์ทัน'); else lose(N.chaser, 'ผีตามมาถึงโถงลิฟต์', phase === 'call' ? 'ถึงลิฟต์แล้วรีบกดเรียกเลย' : 'เจอตัวที่มีลิฟต์แล้วเข้าได้ทันที ไม่ต้องรอประตูเปิดสุด'); return; }
          S.ambient(.5 + p * .4);
        },
        draw: function (dt) {
          var on = zi >= 0 && zi < 3, k = on ? ease(zoom) : 0, tx = on ? [-.63, 0, .63][zi] : 0, bt = S.heart(.15 + p * .8, dt), d = Math.min(1, p); sx = tx * k;
          A.corridor(c, W, H, { mode: run.mode, pal: N.event === 'fog' ? A.paint(run.mode, N.tint) : pal, dist: 0, len: stop * (1 - k * .78), camX: sx, t: time, open: open, empty: empty, hint: CFG.shaftHint, light: 1 - .3 * d });
          vignette(d * d * .5 + bt * .14); if (k > .02) return;
          // กระจกเหนือประตู: ผีเดินมา ไฟข้างหลังมันดับตามมาทีละดวง
          var R = A.liftRects(W, H)[1], top = R.y - R.w / .52 * .32, r = clamp((top - 22) / 2, 24, 70), x = W / 2, y = top - 9 - r, z = 7 * Math.pow(.085, d), f = r * .8; ring(x, y, r);
          c.save(); c.translate(x - r, y - r); A.corridor(c, r * 2, r * 2, { mode: run.mode, pal: pal, seed: 1, dist: 0, len: 60, t: time, off: Math.ceil((1 - d) * 16) }); c.restore();
          A.ghost(c, N.chaser, run.mode, x + (calm ? 0 : Math.sin(time * (3 + d * 5)) * r * .05), y - r * .16 + 1.15 * f / z, 2.5 * f / z); c.restore();
          if (glass) { glass.shift(c, cv); glass.tick(time); }
        } };
    }

    function fall(n) {
      var t = 0; return { name: 'fall',
        enter: function () { S.play('fall'); say('ไม่มีพื้น!'); after(1.45, function () { shake = 1; card('ตกปล่องลิฟต์', 'ลิฟต์ตัวที่ ' + n + ' เปิดมาแต่ไม่มีลิฟต์มาจอด ' + (CFG.shaftHint < 1 ? 'ประตูเปิดเกินครึ่งถึงจะเห็นว่าข้างในมีพื้นไหม' : 'ไม่แน่ใจก็ปล่อยผ่าน รอรอบใหม่ได้'), null); }); },
        update: function (dt) { t += dt; run.sec += dt; },
        draw: function () {
          c.fillStyle = '#030606'; c.fillRect(0, 0, W, H); var off = t * t * 1500 % 170;
          for (var y = -170; y < H + 170; y += 170) { var yy = y - off + 170; A.quad(c, [0, yy, W * .24, yy - 26, W * .24, yy - 4, 0, yy + 26], '#33413e'); A.quad(c, [W, yy, W * .76, yy - 26, W * .76, yy - 4, W, yy + 26], '#2a3533'); c.fillStyle = '#18211f'; c.fillRect(W * .24, yy - 26, W * .52, 14); }
          var g = Math.max(4, W * .2 * (1 - t / 1.4)); c.fillStyle = 'rgba(255,226,160,' + clamp(.8 - t * .5, 0, 1) + ')'; c.fillRect(W / 2 - g / 2, H * .1, g, g * 1.6); A.line(c, [W * .5, 0, W * .5 + Math.sin(t * 9) * 8, H], 4, '#565a50');
        } };
    }

    /* ---------- รีบปิดประตูหนีผี ---------- */
    function shut(k, p, hits, N) {
      var B = M().shut, sec = B.run[0] + (B.run[1] - B.run[0]) * Math.min(1, p), t = -.3, gap = 1, g = 1, cr = 0, closed = false, z0 = Math.max(1.5, 7 * Math.pow(.085, p));
      function hit() { if (closed) return; gap = Math.max(0, gap - B.tap); S.play('tap'); shake = Math.max(shake, .1); }
      return { name: 'shut', plan: N, info: function () { return { gap: gap, t: t, sec: sec, closed: closed, hits: hits, p: p }; },
        enter: function () { panel('รัวปิดประตู! มันวิ่งมาแล้ว', '<button type="button" class="big shut" style="width:min(56vw,31vh,240px);height:min(56vw,31vh,240px)">' + ICON.shut + 'ปิดประตู</button>'); press($('.big'), hit); },
        key: function (x) { if (x === ' ' || x === 'Enter') hit(); },
        update: function (dt) {
          run.sec += dt; g += (gap - g) * Math.min(1, dt * 16); if (closed) return; t += dt; var q = clamp(t / sec, 0, 1); bar(1 - q); S.ambient(.7 + q * .3);
          cr -= dt; if (cr < 0) { cr = .4 - q * .16; S.play('near', .35 + .65 * q); }
          if (gap <= 0) { closed = true; ui.innerHTML = ''; S.play('bang'); shake = .6; after(.45, function () { S.play('bang'); shake = .35; }); after(1, function () { go(ride(k)); }); }
          else if (q >= 1) { closed = true; lose(N.chaser, 'ปิดประตูไม่ทัน ผีขึ้นมาด้วย', 'เข้าลิฟต์แล้วรัวปุ่มปิดประตูทันที'); }
        },
        draw: function (dt) {
          var a = area(), q = clamp(t / sec, 0, 1), turn = 1 - ease((t + .3) / .45);
          A.room(c, W, H, { mode: run.mode, area: a, led: String(floor()), light: .85, gap: g, yaw: turn * 1.1, inside: function (c, x, y, w, h) {
            if (g < .02) return; var z = z0 * Math.pow(.55 / z0, q), f = h * .8, run1 = Math.abs(Math.sin(time * 11)) * .05;
            c.save(); c.translate(x, y); A.corridor(c, w, h, { mode: run.mode, pal: N.pal, seed: 1, dist: 0, len: 60, t: time, off: Math.ceil((1 - q * .7) * 9) }); c.restore();
            A.ghost(c, N.chaser, run.mode, x + w / 2 + (calm ? 0 : Math.sin(time * 11) * w * .02), y + h * .42 + (1.15 - run1) * f / z, 2.5 * f / z);
          } }); vignette(closed ? 0 : q * q * .55 + S.heart(.4 + q * .6, dt) * .12);
        } };
    }

    /* ---------- ในลิฟต์ ---------- */
    function area() { var land = W > H && H <= 540; return land ? { x: 0, y: 0, w: W * .46, h: H } : { x: 0, y: 0, w: W, h: H * .45 }; }
    function tall() { return { x: 0, y: H * .06, w: W, h: H * .8 }; }
    function ride(k) {
      var G = GHOSTS[k], E, started = false, over = false, dn = 0, B = M().shut, lamp = 1, lit = 1, seen = false, carded = false;
      var base = { name: 'ride', ghost: k, info: function () { return { started: started, over: over, e: E }; },
        enter: function () {
          // เงียบ แล้วลิฟต์กระตุก ไฟตกครั้งเดียว พอไฟกลับมาผีประจำลิฟต์ก็อยู่ในนี้แล้ว
          S.ambient(.2); after(B.calm, function () { S.play('jolt'); shake = 1; lamp = 0; });
          after(B.calm + B.dark, function () { S.play('light'); lamp = 1; seen = true; S.ambient(.6); S.play(k === 'child' ? 'giggle' : run.mode === 'full' ? 'breath' : 'whisper'); });
          after(B.calm + B.dark + .9, function () {
            html('<div class="scr mid"><p>เจอ</p><h2>' + G.name + '</h2><p class="rl">' + G.rule + '</p>' + (M().waitForReady ? '<button type="button" class="btn" data-go>พร้อม</button>' : '<div class="bar" style="width:min(70%,260px)"><i></i></div>') + '</div>'); carded = true;
            if (M().waitForReady) $('[data-go]').onclick = begin; else { base.count = M().ruleSec; after(M().ruleSec, begin); }
          });
        },
        update: function (dt) { if (started || !carded) run.sec += dt; if (base.count > 0) { base.count -= dt; var b = $('.bar i'); if (b) b.style.transform = 'scaleX(' + clamp(base.count / M().ruleSec, 0, 1) + ')'; } if (started && !over) E.update(dt); else if (over) dn += dt; },
        draw: function (dt) {
          if (E && (started || over)) return E.draw(area(), dt, dn); var a = tall(); lit += clamp(lamp - lit, -dt * 9, dt * 5);
          A.room(c, W, H, { mode: run.mode, area: a, led: lit < .3 ? '' : floor() + (Math.sin(time * 5) > -.4 ? '▼' : ''), light: .82 * lit, gap: 0 });
          if (seen) A.ghost(c, k, run.mode, a.x + a.w / 2, a.y + a.h * 1.02, a.h * .74, { a: lit }); if (carded) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, 0, W, H); }
        },
        key: function (key) { if (started && !over && E.key) E.key(key); }
      };
      function begin() { if (started) return; ui.innerHTML = ''; started = true; E = ENC[k](done); E.start(); }
      function done(ok, why) {
        if (over) return; over = true; el.onpointerdown = null; if (!ok) return lose(k, why || G.name + 'จับได้', G.tip);
        run.seen.push(k); S.play('good'); ui.innerHTML = ''; say('รอดแล้ว'); led.textContent = 'ชั้น ' + (CFG.floors[run.i + 1] || 1);
        after(.7, function () { S.play('ding'); }); after(1.5, function () { cut(function () { run.i++; save(); chase(); }); });
      }
      return base;
    }
    function panel(rule, body, go) { html('<div class="panel"><p class="rule">' + rule + '</p><div class="bar' + (go ? ' go' : '') + '" role="presentation"><i></i></div><div class="body">' + body + '</div></div>'); }
    function bar(v) { var b = $('.bar i'); if (b) b.style.transform = 'scaleX(' + clamp(v, 0, 1) + ')'; }
    function shaft(a, o) { o.mode = run.mode; o.area = a; if (o.led == null) o.led = floor() + '▼'; return A.room(c, W, H, o); }
    function ledDown(p) { return p > .8 ? String(CFG.floors[run.i + 1] || 1) : floor() + (Math.sin(time * 5) > -.4 ? '▼' : ''); }
    function creep(danger, dt) { S.ambient(.55 + danger * .45); vignette(danger * .5 + S.heart(.1 + danger * .85, dt) * .12); }

    var ENC = {
      // ห้ามแตะจอจนไฟติด
      blind: function (done) {
        var sec = lv(M().blind.sec), t = -1.6, sn = 1, end = 0, lit = 1;
        function bad(e) { if (t < 0 || t > sec) return; done(false, 'มันได้ยินเสียงเราขยับ'); }
        return { type: 'blind',
          start: function () {
            say('ปล่อยมือจากจอ'); S.play('light'); el.onpointerdown = function (e) { if (!(e.target.closest && e.target.closest('.hud'))) bad(); };
            after(1.6, function () { say('นิ่งไว้'); after(1.4, function () { if (t < sec) say(''); }); });
            [.42, .74].forEach(function (p, i) { after(1.6 + sec * p, function () { var b = document.createElement('button'); b.type = 'button'; b.className = 'trap'; b.textContent = i ? 'เปิดประตู' : 'เปิดไฟ'; b.style.cssText = i ? 'left:50%;top:72%;transform:translateX(-50%)' : 'left:14%;top:78%'; b.onclick = bad; ui.appendChild(b); after(1.9, function () { b.remove(); }); }); });
          },
          key: function () { bad(); },
          update: function (dt) {
            t += dt; lit += ((t < 0 ? .5 : 0) - lit) * Math.min(1, dt * 3); if (t > 0 && t < sec) { sn -= dt; if (sn < 0) { sn = 1.9 + Math.random(); S.play(run.mode === 'full' && Math.random() < .5 ? 'breath' : 'sniff'); } }
            if (t >= sec) { lit = Math.min(1, lit + dt * 9); if (!end) { end = 1; S.play('light'); each('.trap', function (b) { b.remove(); }); after(.6, function () { done(true); }); } }
          },
          draw: function (a, dt) {
            var p = clamp(t / sec, 0, 1), full = { x: 0, y: H * .06, w: W, h: H * .8 }, R = shaft(full, { light: lit, led: p >= 1 ? undefined : '' });
            if (t > 0 && p < 1) { // ใกล้เข้ามา แล้วส่ายหน้าดมหา
              var z = ease(Math.min(1, p * 1.7)), sw = Math.sin(t * .9) * W * .2 * z, h = H * (.34 + z * .5), al = Math.min(.9, .25 + p * .9); c.save();
              if (z < .8) A.ghost(c, 'blind', run.mode, W / 2 + sw, H * (.74 + z * .34), h * 1.25, { a: al }); else A.face(c, 'blind', run.mode, W / 2 + sw * 1.25, H * .47 + Math.sin(t * 1.7) * 14, Math.min(W * 1.02, H * .56), { a: al, r: Math.sin(t * .8) * .16 }); c.restore();
              var g = c.createRadialGradient(W / 2 + sw, H * .45, W * .16, W / 2, H * .5, H * .62); g.addColorStop(0, 'rgba(2,6,6,.18)'); g.addColorStop(1, 'rgba(2,6,6,.93)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
            }
            creep(t > 0 && p < 1 ? .3 + p * .5 : 0, dt);
          } };
      },

      // ห้ามหันไปมอง
      behind: function (done) {
        var fin = done, K = CFG.pullCrack, taps = 0, stage = 0, glass = null, strong = false, B = M().behind, sec = lv(B.sec), pull = lv(B.pull), t = 0, g = 0, v = 0, dir = Math.random() < .5 ? -1 : 1, turn = 1.6, hold = 0, callT = 1.4, text = ['เธอ... หันมาหน่อย', 'ลืมของไว้นะ', 'ข้างหลังมีใครไม่รู้', 'หันมาเร็ว'], n = 0;
        done = function (a, b) { if (glass) { glass.clear(); glass = null; } fin(a, b); };
        function rect(q) { var o = cv.getBoundingClientRect(), r = q.getBoundingClientRect(); return [r.left - o.left, r.top - o.top, r.width, r.height]; }
        function crack(x, y) { // จอแตกแบบเดียวกับปุ่มเรียกลิฟต์ แต่เว้นเข็มกับปุ่มลูกศรให้อ่านออก
          if (stage >= K.max) return; glass = glass || LG.glass(ui, W, H, cv.width / W, run.mode === 'kid', [$('.gz')].concat([].slice.call(ui.querySelectorAll('.big'))).map(rect)); glass.hit(x, y, ++stage); S.play('glass', stage); shake = Math.max(shake, .32);
        }
        function tapped(e) { var n = ++taps - K.from, r = rect(e.currentTarget), o = cv.getBoundingClientRect(); if (n >= 0 && n % K.every === 0) crack(e.clientX ? e.clientX - o.left : r[0] + r[2] / 2, r[1] - 8); }
        function trap() { var b = document.createElement('button'); b.type = 'button'; b.className = 'trap'; b.innerHTML = '<span></span>'; b.firstChild.textContent = '“' + text[n++ % text.length] + '”'; b.setAttribute('aria-label', 'หันไปมอง'); b.style.cssText = (dir < 0 ? 'left:10px' : 'right:10px') + ';top:' + (H > 540 ? '25%' : '20%'); press(b, function () { done(false, 'เผลอหันไปมองจนได้'); }); ui.appendChild(b); after(2, function () { b.remove(); }); S.play('call'); }
        return { type: 'behind', get g() { return g; }, get dir() { return dir; },
          start: function () {
            panel('ห้ามหัน! คุมเข็มให้อยู่ตรงกลาง', '<div class="gz"><i></i></div><div class="two"><button type="button" class="big" aria-label="ดึงหน้าไปทางซ้าย">' + ICON.al + 'ซ้าย</button><button type="button" class="big" aria-label="ดึงหน้าไปทางขวา">' + ICON.ar + 'ขวา</button></div>', true); $('.body').style.placeContent = 'stretch';
            each('.big', function (b, i) { var s = i ? 1 : -1; b.addEventListener('pointerdown', function (e) { e.preventDefault(); hold = s; tapped(e); try { b.setPointerCapture(e.pointerId); } catch (x) {} }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (k) { b.addEventListener(k, function () { if (hold === s) hold = 0; }); }); b.addEventListener('click', function (e) { if (e.detail === 0) g += s * .14; }); });
          },
          key: function (k) { if (k === 'ArrowLeft') g -= .14; if (k === 'ArrowRight') g += .14; },
          update: function (dt) {
            t += dt; turn -= dt; if (turn < 0) { turn = 1.5 + Math.random() * 1.5; if (Math.random() < .7) dir = -dir; }
            v += ((dir * pull * Math.min(1, .3 + t * .35) * (1 + t / sec * .3)) + hold * B.push - v) * Math.min(1, dt * 6); g += v * dt; callT -= dt; if (callT < 0) { callT = 3.2 + Math.random() * 1.2; trap(); }
            var i = $('.gz i'); if (i) i.style.left = 50 + clamp(g, -1, 1) * 46 + '%'; bar(t / sec); if (Math.abs(g) >= 1) return done(false, 'หน้าหันไปเจอมันพอดี'); if (Math.abs(g) > K.at !== strong) { strong = !strong; if (strong) crack(W * (g < 0 ? rnd(12, 30) : rnd(70, 88)) / 100, H * rnd(14, 30) / 100); } if (t >= sec) done(true);
          },
          draw: function (a, dt) {
            shaft(a, { light: .62 + .1 * Math.sin(time * 3), yaw: g, led: ledDown(t / sec) }); var e = Math.abs(g), s = g < 0 ? -1 : 1, d = clamp((e - .22) / .78, 0, 1);
            if (d > 0) A.face(c, 'behind', run.mode, a.x + a.w / 2 + s * a.w * (.88 - d * .62), a.y + a.h * .56, a.h * (.75 + d * .25), { r: -s * .22 }); creep(e, dt); if (glass) { glass.shift(c, cv); glass.tick(time); }
          } };
      },

      // แตะแกะมือผีออกจากขอบประตู
      climb: function (done) {
        var C = M().climb, step = lv(C.step), every = lv(C.every), grow = lv(C.grow), t = 0, hold = 0, gap = C.start, g = gap, next = .15, hands = [], off = [], cr = 1.2, geo = null, won = false;
        function per() { return H > 540 ? 5 : 3; }
        function drop(o) { var i = hands.indexOf(o); if (i < 0) return; hands.splice(i, 1); o.b.remove(); o.t = 0; off.push(o); gap = Math.max(0, gap - step * (1 + Math.max(0, t - 14) / 14)); hold = .3; S.play('tap'); }
        function grab() {
          var free = [], n = per(); [-1, 1].forEach(function (s) { for (var i = 0; i < n; i++) if (!hands.some(function (h) { return h.s === s && h.i === i; })) free.push([s, i]); }); if (!free.length) return;
          var f = one(free), o = { s: f[0], i: f[1], in: 0, b: document.createElement('button') }; o.b.type = 'button'; o.b.className = 'hand'; o.b.setAttribute('aria-label', 'มือผี ' + (o.s < 0 ? 'ซ้าย' : 'ขวา')); press(o.b, function () { drop(o); }); ui.appendChild(o.b); hands.push(o); place(o); S.play('step');
        }
        function place(o) { if (!geo) return; var n = per(), hh = geo.h * .88 / n, w = Math.max(74, geo.w * .36); o.b.style.cssText = 'left:' + (geo.mid + o.s * Math.max(geo.o + w * .3, w * .5) - w / 2) + 'px;top:' + (geo.y + geo.h * .06 + o.i * hh) + 'px;width:' + w + 'px;height:' + hh + 'px'; }
        return { type: 'climb', get gap() { return gap; }, get hands() { return hands.length; },
          start: function () { html('<div class="strip"><p class="rule">แตะมือผีให้หลุด ประตูจะค่อยๆ ปิด</p><div class="bar go" role="presentation"><i></i></div></div>'); },
          key: function (k) { if ((k === ' ' || k === 'Enter') && hands[0]) drop(hands[0]); },
          update: function (dt) {
            if (won) return; t += dt; hold -= dt; next -= dt; if (next < 0 && geo) { next = every * (.8 + Math.random() * .4); grab(); if (Math.random() < C.pair) grab(); }
            if (!hands.length) gap -= C.idle * dt; else if (hold <= 0) gap += Math.min(C.most, hands.length) * grow * dt; cr -= dt; // ไม่มีมือเกาะ ประตูปิดเอง  มีมือเกาะ ประตูโดนง้าง ยกเว้นช่วงสั้นๆ หลังแกะมือ
            if (cr < 0) { cr = 2.2; S.play(run.mode === 'full' ? 'scrape' : 'creak'); } bar(1 - gap);
            if (gap >= 1) return done(false, 'มันง้างประตูเข้ามาได้'); if (gap <= 0) { won = true; hands.slice().forEach(function (h) { h.b.remove(); }); hands = []; gap = 0; S.play('bang'); shake = .4; done(true); }
          },
          draw: function (a, dt) {
            g += (gap - g) * Math.min(1, dt * 12); hands.forEach(function (o) { o.in = Math.min(1, o.in + dt * 7); }); off = off.filter(function (o) { return (o.t += dt) < .3; });
            var kid = run.mode === 'kid', sk = kid ? '#bfe0c8' : '#76837a', dk = kid ? '#5f9a73' : '#1c2320';
            shaft(tall(), { light: .82, gap: g, led: String(floor()),
              inside: function (c, x, y, w, h) { if (g > .02) A.face(c, 'climb', run.mode, x + w / 2 + Math.sin(time * 2) * 5, y + h * (.5 - g * .06), h * (.5 + g * .28), { r: Math.sin(time * 1.4) * .07 }); },
              over: function (c, x, y, w, h, mid, o) {
                geo = { y: y, h: h, w: w, mid: mid, o: o }; var hh = h * .88 / per();
                hands.concat(off).forEach(function (q) {
                  var s = q.s, out = q.t == null ? 1 - ease(q.in) : ease(q.t / .3), cy = y + h * .06 + (q.i + .5) * hh, ex = mid + s * o - s * out * w * .3, r = w * .2; c.globalAlpha = q.t == null ? 1 : 1 - out;
                  [[dk, .23], [sk, .15]].forEach(function (k) { for (var j = 0; j < 4; j++) { var fy = cy + (j - 1.5) * hh * .21 + Math.sin(time * 6 + j + q.i) * 1.2; A.line(c, [ex - s * r * .35, fy + hh * .03, ex + s * r * .55, fy - hh * .02, ex + s * r * (1 + (j % 3 ? .1 : 0)), fy + hh * .06], hh * k[1], k[0]); if (!kid && k[1] < .2) A.line(c, [ex + s * r, fy + hh * .05, ex + s * r * 1.22, fy + hh * .09], hh * .08, '#15110e'); } });
                }); c.globalAlpha = 1;
              } }); if (!won) hands.forEach(place); creep(g, dt);
          } };
      },

      // หาเลขเรียงลำดับ
      child: function (done) {
        var C = M().child, n = lv(C.n), sec = lv(C.sec), left = sec, next = 1, gig = 3, col = { 9: 3, 12: 4, 16: 4, 20: 5, 25: 5 }[n] || Math.ceil(Math.sqrt(n));
        return { type: 'child',
          start: function () {
            var l = []; for (var i = 1; i <= n; i++) l.push(i); panel('หาเลข <b id="lg-n">1</b>', '<div class="grid" style="--c:' + col + '">' + shuffle(l).map(function (x) { return '<button type="button" class="fl" data-n="' + x + '">' + x + '</button>'; }).join('') + '</div>'); $('.body').style.placeContent = 'stretch';
            each('.fl', function (b) { press(b, function () { var x = +b.dataset.n; if (x < next) return; if (x !== next) { left -= C.miss; S.play('bad'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; } b.classList.add('ok'); S.play('good'); next++; if (next > n) return done(true); $('#lg-n').textContent = next; }); });
          },
          update: function (dt) { left -= dt; gig -= dt; if (gig < 0) { gig = 4.5; S.play('giggle'); } bar(left / sec); if (left <= 0) done(false, 'กดปุ่มไม่ทัน'); },
          draw: function (a, dt) { var p = 1 - left / sec; shaft(a, { light: .8 - p * .25, led: String(Math.floor(time * 6) % 25 + 1) }); A.ghost(c, 'child', run.mode, a.x + a.w * (.3 + p * .2) + Math.sin(time * 3) * 4, a.y + a.h * (1 + p * .35), a.h * (.72 + p * .7)); creep(p, dt); } };
      },

      // ไล่ผีลงให้น้ำหนักพอดี
      crowd: function (done) {
        var C = M().crowd, n = lv(C.ghosts), rounds = lv(C.rounds), sec = lv(C.sec), left = sec, rd = 0, w, need, sel, msg = '', sway = 0;
        function deal() { // สุ่มน้ำหนักไม่ซ้ำ แล้วตั้งส่วนที่เกินจากผี 2 ตัว จึงมีคำตอบเสมอ
          var l = [], hard = Math.random() < (C.carry || 0); for (var i = C.min; i <= C.max; i++) l.push(i); do { w = shuffle(l).slice(0, n); need = w[0] + w[1]; } while (w.indexOf(need) >= 0 || (hard && w[0] % 10 + w[1] % 10 < 10)); w = shuffle(w); sel = w.map(function () { return false; });
          var all = w.reduce(function (a, b) { return a + b; }, 0);
          panel('ไล่ผีลงให้พอดี' + (rounds > 1 ? ' รอบ ' + (rd + 1) + '/' + rounds : ''), '<div class="need">รับได้ ' + (all - need) + ' ตอนนี้ ' + all + '<br>ต้องไล่ลง <b>' + need + '</b> กก. พอดี<span id="lg-s"></span></div><div class="grid" style="--c:' + (n > 4 ? 3 : n) + '">' + w.map(function (x, i) { return '<button type="button" class="wt" data-i="' + i + '" aria-pressed="false"><canvas width="164" height="164" aria-hidden="true"></canvas><span>' + x + ' <small>กก.</small></span></button>'; }).join('') + '</div>'); $('.body').style.cssText = 'place-content:stretch;grid-template-rows:auto 1fr';
          each('.wt canvas', function (v, i) { A.face(v.getContext('2d'), ['crowd', 'child', 'chaser', 'climb', 'mirror', 'corner'][(i + rd) % 6], run.mode, 82, 82, 168); });
          each('.wt', function (b, i) { press(b, function () {
            sel[i] = !sel[i]; b.classList.toggle('on', sel[i]); b.setAttribute('aria-pressed', sel[i]); S.play('tap'); var s = 0; sel.forEach(function (v, j) { if (v) s += w[j]; }); if (C.showSum) $('#lg-s').textContent = s ? ' (เลือกแล้ว ' + s + ')' : '';
            if (s === need) { S.play('good'); sway = 1; rd++; if (rd >= rounds) done(true); else deal(); }
            else if (s > need) { left -= C.miss; S.play('bad'); sway = 1; shake = .5; sel = sel.map(function () { return false; }); each('.wt', function (x) { x.classList.remove('on', 'no'); void x.offsetWidth; x.classList.add('no'); x.setAttribute('aria-pressed', false); }); if (C.showSum) $('#lg-s').textContent = ' (' + s + ' มากไป)'; }
          }); });
        }
        return { type: 'crowd', get w() { return w; }, get need() { return need; }, start: deal,
          update: function (dt) { left -= dt; sway = Math.max(0, sway - dt); bar(left / sec); if (left <= 0) done(false, 'สายลิฟต์ขาด'); },
          draw: function (a, dt) {
            var p = 1 - left / sec, y = calm ? 0 : Math.sin(time * 9) * sway * 7 + p * 6; c.save(); c.translate(0, y); shaft(a, { light: .85 - p * .3, led: Math.sin(time * 6) > 0 ? 'เกิน' : '' }); if (w) w.forEach(function (x, i) { if (sel[i]) return; A.ghost(c, ['crowd', 'child', 'chaser', 'climb', 'mirror', 'corner'][(i + rd) % 6], run.mode, a.x + a.w * (.14 + .72 * i / (n - 1)), a.y + a.h * (1.16 + (i % 2) * .1), a.h * (.82 + (i % 2) * .14) + Math.sin(time * 2 + i) * 3); }); c.restore(); creep(p, dt);
          } };
      },

      // คิดเลขใส่รหัสประตู
      corner: function (done) {
        var C = M().corner, n = lv(C.n), sec = lv(C.sec), kind = lv(C.sums), left = sec, k = 0, ans, near = 0, lastStep = 0;
        function sum() {
          var a, b, t = Math.random() < .5;
          if (C.min) { // โหมดหลอน: เลข 2 หลักทั้งคู่ ส่วนใหญ่ต้องทดหรือยืม
            var hi = +kind.replace(/\D/g, ''), hard = Math.random() < C.carry, T = C.times, op = one(kind.indexOf('x') > 0 ? ['+', '-', 'x'] : ['+', '-']);
            if (op === 'x') { a = rnd(T[0], T[1]); b = rnd(T[2], T[3]); ans = a * b; return a + ' × ' + b; }
            do { a = rnd(C.min, hi - 1); b = rnd(C.min, hi - 1); } while (a % 10 === 0 || b % 10 === 0 || (op === '+' ? a + b > hi || (hard && a % 10 + b % 10 < 10) : a - b < 6 || (hard && a % 10 >= b % 10)));
            ans = op === '+' ? a + b : a - b; return a + (op === '+' ? ' + ' : ' − ') + b;
          }
          if (kind[0] === 'x') { a = rnd(2, +kind.slice(1)); b = rnd(2, 9); ans = a * b; return a + ' × ' + b; }
          var m = +kind.replace(/\D/g, ''); if (kind[1] === '-' && t) { a = rnd(Math.ceil(m / 3), m); b = rnd(1, a - 1); ans = a - b; return a + ' − ' + b; } a = rnd(1, m - 2); b = rnd(1, m - a); ans = a + b; return a + ' + ' + b;
        }
        function deal() {
          var q = sum(), o = [ans], g = 0; if (C.close) o = o.concat(shuffle([10, -10]).filter(function (v) { return ans + v > 0; }).slice(0, 1).concat(shuffle([1, -1, 2, -2, 9, 11]).filter(function (v) { return ans + v > 0; }).slice(0, 2)).map(function (v) { return ans + v; })); while (o.length < 4) { var x = ans + rnd(1, kind[0] === 'x' || ans > 20 ? 11 : 4) * (Math.random() < .5 ? -1 : 1); if (g++ > 200) x = ans + o.length + 4; if (x >= 0 && o.indexOf(x) < 0) o.push(x); }
          panel('ใส่รหัสเปิดประตู', '<div class="ans"><div class="q"><div class="dots">' + Array(n).fill(0).map(function (_, i) { return '<b' + (i < k ? ' class="on"' : '') + '></b>'; }).join('') + '</div>' + q + ' = ?</div>' + shuffle(o).map(function (x) { return '<button type="button" class="fl" data-a="' + x + '">' + x + '</button>'; }).join('') + '</div>'); $('.body').style.placeContent = 'stretch';
          each('.fl', function (b) { press(b, function () { if (+b.dataset.a === ans) { S.play('good'); k++; if (k >= n) done(true); else deal(); } else { left -= C.miss; shake = .4; S.play('bad'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } }); });
        }
        return { type: 'corner', get ans() { return ans; }, start: deal,
          update: function (dt) { left -= dt; var p = 1 - left / sec, sNow = Math.floor(p * 7); if (sNow !== lastStep) { lastStep = sNow; S.play('step'); S.play('light'); } near += (sNow / 7 - near) * Math.min(1, dt * 9); bar(left / sec); if (left <= 0) done(false, 'มันเดินมาถึงตัวแล้ว'); },
          draw: function (a, dt) { shaft(a, { view: 'mirror', light: .66 + .16 * Math.sin(time * 2.2) }); A.ghost(c, 'corner', run.mode, a.x + a.w * (.72 - near * .22), a.y + a.h * (.96 + near * .75), a.h * (.72 + near * 1.15), { back: near < .5 }); creep(near, dt); } };
      },

      // จับคู่ภาพ
      mirror: function (done) {
        var C = M().mirror, n = lv(C.pairs), sec = lv(C.sec), left = sec, up = [], got = 0, lock = C.peek > 0, peek = C.peek, cards;
        return { type: 'mirror', get cards() { return cards; },
          start: function () {
            cards = shuffle(shuffle(PICS.map(function (_, i) { return i; })).slice(0, n).reduce(function (a, i) { return a.concat(i, i); }, []));
            panel(lock ? 'จำภาพไว้' : 'จับคู่ภาพให้ครบ', '<div class="grid" style="--c:4">' + cards.map(function (p, i) { return '<button type="button" class="card' + (lock ? ' up' : '') + '" data-p="' + p + '" aria-label="ภาพที่ ' + (i + 1) + '"><svg viewBox="0 0 64 64" aria-hidden="true">' + PICS[p][1] + '</svg></button>'; }).join('') + '</div>'); $('.body').style.placeContent = 'stretch';
            if (lock) after(peek, function () { lock = false; each('.card', function (b) { b.classList.remove('up'); }); $('.rule').textContent = 'จับคู่ภาพให้ครบ'; });
            each('.card', function (b, i) { press(b, function () {
              if (lock || b.classList.contains('up') || b.classList.contains('ok')) return; b.classList.add('up'); b.setAttribute('aria-label', PICS[cards[i]][0]); up.push(b); S.play('tap'); if (up.length < 2) return;
              var x = up; up = []; if (x[0].dataset.p === x[1].dataset.p) { x.forEach(function (q) { q.classList.add('ok'); }); S.play('good'); if (++got >= n) done(true); return; }
              lock = true; after(.7, function () { lock = false; x.forEach(function (q) { q.classList.remove('up'); }); });
            }); });
          },
          update: function (dt) { if (peek > 0) { peek -= dt; return; } left -= dt; bar(left / sec); if (left <= 0) done(false, 'มันออกมาจากกระจกแล้ว'); },
          draw: function (a, dt) {
            var p = 1 - left / sec, o = clamp((p - .45) / .55, 0, 1), R = shaft(a, { view: 'mirror', light: .78 - p * .2, inside: function (c, x, y, w, h) { A.ghost(c, 'mirror', run.mode, x + w / 2 + Math.sin(time) * 5, y + h * (1.05 + p * .8), h * (.7 + p * 1.25), { a: .55 + p * .45 }); } });
            if (o > 0) { var sk = run.mode === 'kid' ? '#bdeeee' : '#627a7a', dk = run.mode === 'kid' ? '#7fc4c4' : '#223030', my = R.y0 + R.h * .74; [-1, 1].forEach(function (s) { for (var i = 0; i < 4; i++) { var x = R.cx + s * R.w * (.16 + i * .05); A.line(c, [x, my, x + s * 3, my + a.h * .13 * o], a.h * .034, dk); A.line(c, [x, my, x + s * 2, my + a.h * .125 * o], a.h * .024, sk); } }); } creep(p, dt);
          } };
      },

      // จับคู่ภาพแข่งกับผี ผลัดกันเปิด เปิดผิดเกินโควตาที่สุ่มไว้จะกลายเป็นผี
      duel: function (done) {
        var C = M().duel, n = lv(C.pairs), lim = lv(C.miss), limit = rnd(lim[0], lim[1]), mem = lv(C.mem), kid = run.mode === 'kid', mine = 0, its = 0, miss = 0, up = [], turn = 'me', lock = false, know = {}, per = lv(C.turn), left = per, pale = 0, lean = 0, cards;
        function B() { return [].slice.call(ui.querySelectorAll('.card')); }
        function see(i) { if (Math.random() < mem) know[i] = cards[i]; }
        function rule(t) { $('.rule').innerHTML = t + '<br><small>เรา ' + mine + ' คู่ ผี ' + its + ' คู่</small>'; }
        function open(i) { var b = B()[i]; b.classList.add('up'); b.setAttribute('aria-label', PICS[cards[i]][0]); up.push(i); see(i); S.play('tap'); }
        function end() { if (its > mine && C.mustWin) return turned('ผีจับคู่ได้มากกว่า', 'จำภาพที่ผีเปิดด้วย แล้วแย่งเปิดคู่นั้นก่อน'); done(true); }
        function next(who) { if (mine + its >= n) return end(); turn = who; lock = who !== 'me'; left = per; rule(who === 'me' ? 'ตาเรา เปิด 2 ใบ' : 'ตาผี'); $('.panel').classList.toggle('its', who !== 'me'); if (who !== 'me') after(C.think, ghost); }
        function judge() {
          var a = up[0], b = up[1], me = turn === 'me'; up = []; lock = true;
          if (cards[a] === cards[b]) { [a, b].forEach(function (i) { B()[i].classList.add('ok'); if (!me) B()[i].classList.add('gh'); delete know[i]; }); if (me) mine++; else its++; S.play(me ? 'good' : kid ? 'giggle' : 'whisper'); rule(me ? 'ตาเรา' : 'ตาผี'); return after(.6, function () { next(me ? 'me' : 'it'); }); }
          if (me) slip(); if (me && miss > limit) return; after(kid ? 1.1 : .85, function () { [a, b].forEach(function (i) { B()[i].classList.remove('up'); }); next(me ? 'it' : 'me'); });
        }
        function slip() { miss++; S.play('bad'); shake = .3; if (miss > limit) { lock = true; after(.8, function () { turned('เปิดผิดบ่อยไป เรากลายเป็นผีแล้ว', 'จำภาพที่ผีเปิดด้วย ไม่ต้องรีบเปิดมั่ว'); }); } }
        function ghost() { // ผีจำได้บ้างไม่ได้บ้าง ตามค่า mem
          var free = cards.map(function (_, i) { return i; }).filter(function (i) { return !B()[i].classList.contains('ok'); }), ks = free.filter(function (i) { return know[i] != null; }), a = -1, b = -1;
          ks.forEach(function (i) { ks.forEach(function (j) { if (i < j && know[i] === know[j]) { a = i; b = j; } }); });
          if (a < 0) { var un = free.filter(function (i) { return know[i] == null; }); a = one(un.length ? un : free); } open(a);
          after(C.think * .8, function () { if (b < 0) { b = ks.filter(function (i) { return i !== a && cards[i] === cards[a]; })[0]; if (b == null) { var u = free.filter(function (i) { return i !== a && know[i] == null; }); b = one(u.length ? u : free.filter(function (i) { return i !== a; })); } } open(b); after(.6, judge); });
        }
        return { type: 'duel', get cards() { return cards; }, get turn() { return lock ? 'wait' : turn; }, get limit() { return limit; }, get miss() { return miss; }, get score() { return [mine, its]; },
          start: function () {
            cards = shuffle(shuffle(PICS.map(function (_, i) { return i; })).slice(0, n).reduce(function (a, i) { return a.concat(i, i); }, []));
            panel('', '<div class="grid" style="--c:4">' + cards.map(function (p, i) { return '<button type="button" class="card" aria-label="ภาพที่ ' + (i + 1) + '"><svg viewBox="0 0 64 64" aria-hidden="true">' + PICS[p][1] + '</svg></button>'; }).join('') + '</div>'); $('.body').style.placeContent = 'stretch'; if (!per) $('.bar').hidden = true;
            each('.card', function (b, i) { press(b, function () { if (lock || turn !== 'me' || b.classList.contains('up') || b.classList.contains('ok')) return; open(i); if (up.length === 2) { lock = true; after(.15, judge); } }); }); next('me');
          },
          update: function (dt) {
            pale += (Math.min(1, miss / (limit + 1)) - pale) * Math.min(1, dt * 2.5); lean += ((turn === 'me' ? 0 : 1) - lean) * Math.min(1, dt * 4); if (!per || lock || turn !== 'me') return; left -= dt; bar(left / per);
            if (left <= 0) { up.forEach(function (i) { B()[i].classList.remove('up'); }); up = []; slip(); if (miss <= limit) next('it'); }
          },
          draw: function (a, dt) {
            shaft(a, { light: .82 - .1 * lean, led: ledDown((mine + its) / n) }); A.ghost(c, 'duel', run.mode, a.x + a.w / 2 + Math.sin(time * 1.3) * 5, a.y + a.h * (1.16 + .04 * lean), a.h * (.98 + .1 * lean)); hands(a, pale, 0); creep(.15 + pale * .6, dt);
          } };
      },
      // หาของให้ผี: หาคำซ่อน หรือครอสเวิร์ด (สุ่มตาม seek.cross)  ตัวสร้างตารางอยู่ใน words.js
      seek: function (done) {
        var C = M().seek, isX = Math.random() < C.cross, K = isX ? C.words : C.hunt, n = lv(K.n), sec = lv(K.sec), left = sec, got = 0, q = 0, note = 0, act = -1, extra = [], fill = {}, sel = [], arm = -1, from = -1, pid = null, o = {}, P;
        Object.keys(K).forEach(function (k) { o[k] = K[k]; }); o.n = n; o.len = lv(K.len); if (K.decoy) o.decoy = lv(K.decoy);
        P = isX ? LG.words.cross(o, sought) : LG.words.hunt(o, sought); var ws = isX ? P.words.map(function (p) { return p.word; }) : P.words, R = P.g.length, L = P.g[0].length, ok = ws.map(function () { return false; });
        sought = ws.map(function (x) { return x.w; }).concat(sought).slice(0, 14);
        var RULE = isX ? ['สะกดชื่อของให้ครบทุกชิ้น', 'แตะรูปเพื่อเลือกคำ แล้วแตะตัวอักษรเรียงกัน'] : o.dirs === 8 ? ['ลากหาชื่อของให้ครบทุกชิ้น', 'มีทั้งเฉียง กลับหลัง และคำหลอก'] : ['ลากนิ้วหาคำให้ครบ', 'หรือแตะตัวแรกกับตัวสุดท้าย'];
        function rule(a, b) { $('.rule').innerHTML = a + '<br><small>' + b + '</small>'; }
        function cells() { return ui.querySelectorAll('.sg>*'); }
        function wrong(t) { S.play('bad'); left -= C.wrong; if (run.mode === 'full') shake = .35; rule(t, C.wrong ? 'เสียเวลาไป ' + C.wrong + ' วินาที' : 'ลองใหม่ได้เลย'); note = 1.3; var b = $('.bar'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); }
        function hit(i) { ok[i] = true; got++; var b = ui.querySelectorAll('.cl')[i]; b.classList.add('ok'); b.querySelector('em').textContent = ws[i].w; S.play('good'); if (got === n) { act = -1; el.onpointerdown = null; after(.45, function () { done(true); }); } }

        /* หาคำซ่อน */
        function line(a, b) { var r = a / L | 0, c0 = a % L, y = (b / L | 0) - r, x = b % L - c0, m = Math.max(Math.abs(x), Math.abs(y)), out = [], k; if (x && y && Math.abs(x) !== Math.abs(y)) return null; for (k = 0; k <= m; k++) out.push((r + Math.sign(y) * k) * L + c0 + Math.sign(x) * k); return out; }
        function show(a) { var cs = cells(); sel.forEach(function (i) { cs[i].classList.remove('on'); }); sel = a || []; sel.forEach(function (i) { cs[i].classList.add('on'); }); }
        function where(e) { var r = $('.sg').getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * L, y: (e.clientY - r.top) / r.height * R }; }
        function cell(p) { return clamp(Math.floor(p.y), 0, R - 1) * L + clamp(Math.floor(p.x), 0, L - 1); }
        // นิ้วเบี้ยวได้ เส้นจะเกาะแนวที่ใกล้ที่สุดใน 8 ทิศ
        function snap(p) { var c0 = from % L, r0 = from / L | 0, x = p.x - c0 - .5, y = p.y - r0 - .5, m = Math.round(Math.max(Math.abs(x), Math.abs(y))), a = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * Math.PI / 4, dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a)); while (m > 0 && (c0 + dx * m < 0 || c0 + dx * m >= L || r0 + dy * m < 0 || r0 + dy * m >= R)) m--; return line(from, (r0 + dy * m) * L + c0 + dx * m); }
        function judge(a) {
          var t = a.map(function (i) { return P.g[i / L | 0][i % L]; }).join(''), u = t.split('').reverse().join(''), i = ws.findIndex(function (x) { return x.w === t || x.w === u; }); arm = -1; show();
          if (i >= 0) { if (ok[i]) return; a.forEach(function (j) { cells()[j].classList.add('ok'); }); return hit(i); }
          if (a.length < 3) return; wrong(P.fakes.some(function (f) { return f.fake === t || f.fake === u; }) ? 'คำหลอก สะกดผิดไปตัวนึง' : 'ไม่ใช่คำนี้');
        }
        function tap(i) { if (arm < 0 || arm === i) { arm = arm === i ? -1 : i; show(arm < 0 ? [] : [i]); return S.play('tap'); } var a = line(arm, i); if (a) return judge(a); arm = i; show([i]); S.play('tap'); }
        function wire() {
          var g = $('.sg'); function stop(e) { e.preventDefault(); }
          g.addEventListener('touchmove', stop, { passive: false }); g.addEventListener('contextmenu', stop);
          g.addEventListener('pointerdown', function (e) { e.preventDefault(); if (act !== 0 || (pid != null && !e.isPrimary)) return; pid = e.pointerId; try { g.setPointerCapture(pid); } catch (x) { /* บางเครื่องจับนิ้วไม่ได้ */ } from = cell(where(e)); if (arm < 0) show([from]); });
          g.addEventListener('pointermove', function (e) { if (from < 0 || e.pointerId !== pid || act !== 0) return; var a = snap(where(e)); if (a.length > 1 || arm < 0) { if (a.length !== sel.length || a[a.length - 1] !== sel[sel.length - 1]) S.play('tap'); show(a); } });
          g.addEventListener('pointerup', function (e) { if (from < 0 || e.pointerId !== pid) return; var a = snap(where(e)), f = from; from = -1; pid = null; if (halt) { arm = -1; return show(); } if (act !== 0) return; if (a.length > 1) judge(a); else tap(f); });
          g.addEventListener('pointercancel', function (e) { if (e.pointerId !== pid) return; from = -1; pid = null; arm = -1; show(); });
          [].forEach.call(cells(), function (b, i) { b.addEventListener('click', function (e) { if (e.detail === 0 && act === 0) tap(i); }); });
        }

        /* ครอสเวิร์ด */
        function at(p, k) { return (p.r + p.d[0] * k) * L + p.c + p.d[1] * k; }
        function gap(i) { var p = P.words[i], k; for (k = 0; k < ws[i].w.length; k++) if (!fill[at(p, k)]) return k; return -1; }
        function mark() { var cs = cells(), p = P.words[act], k; [].forEach.call(cs, function (b) { b.classList.remove('on', 'nx'); }); each('.cl', function (b, i) { b.classList.toggle('on', i === act); b.setAttribute('aria-pressed', i === act); }); if (!p) return; for (k = 0; k < ws[act].w.length; k++) cs[at(p, k)].classList.add('on'); cs[at(p, gap(act))].classList.add('nx'); }
        function choose(i) {
          if (ok[i] || got === n) return; act = i; var w = ws[i].w; if (!extra[i]) extra[i] = LG.words.extra(w, lv(K.extra));
          var need = w.split('').filter(function (_, k) { return !fill[at(P.words[i], k)]; }), ts = shuffle(need.concat(extra[i])), k = $('.keys'); k.style.setProperty('--c', Math.max(5, Math.ceil(ts.length / 2)));
          k.innerHTML = ts.map(function (t) { return '<button type="button" class="key">' + t + '</button>'; }).join(''); each('.key', function (b) { press(b, function () { type(b); }); }); mark();
        }
        function type(b) {
          if (act < 0 || b.classList.contains('gone')) return; var i = gap(act), id = at(P.words[act], i); if (b.textContent !== ws[act].w[i]) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return wrong('ยังไม่ใช่ตัวนี้'); }
          fill[id] = 1; b.classList.add('gone'); cells()[id].textContent = ws[act].w[i]; S.play('tap');
          var was = act; ws.forEach(function (_, j) { if (!ok[j] && gap(j) < 0) { P.words[j] && [].forEach.call(ws[j].w, function (_, k) { cells()[at(P.words[j], k)].classList.add('ok'); }); hit(j); } });
          if (got === n) return mark(); if (ok[was]) { var nx = -1; ws.forEach(function (_, j) { if (!ok[j] && nx < 0) nx = j; }); return choose(nx); } mark();
        }
        return { type: 'seek', get P() { return P; }, get cross() { return isX; }, get act() { return act; }, get ok() { return ok; }, get left() { return left; }, need: function () { return ws[act].w[gap(act)]; },
          start: function () {
            panel('', '<div class="clues' + (isX ? ' x' : '') + '" style="--c:' + (isX ? n : n > 4 ? 3 : 2) + '">' + ws.map(function (x) { var t = isX ? 'button' : 'div'; return '<' + t + (isX ? ' type="button"' : '') + ' class="cl"><i aria-hidden="true">' + x.pic + '</i><span>' + x.th + '<em>' + (C.english ? x.w : '') + '</em></span></' + t + '>'; }).join('') + '</div><div class="sgw"><div class="sg' + (isX ? ' x' : '') + '" style="--c:' + L + ';--r:' + R + '">' + P.g.map(function (r) { return r.map(function (ch) { return isX ? (ch ? '<b class="ce"></b>' : '<i></i>') : '<button type="button" class="ce">' + ch + '</button>'; }).join(''); }).join('') + '</div></div>' + (isX ? '<div class="keys"></div>' : ''));
            $('.panel').classList.add('seek'); if (isX) $('.panel').classList.add('cw'); if (run.mode === 'full') $('.panel').classList.add('dim'); rule(RULE[0], RULE[1]);
            if (isX) { each('.cl', function (b, i) { press(b, function () { S.play('tap'); choose(i); }); }); [].forEach.call(cells(), function (b, id) { if (b.classList.contains('ce')) press(b, function () { var list = []; P.words.forEach(function (p, i) { for (var k = 0; k < ws[i].w.length; k++) if (at(p, k) === id && !ok[i]) list.push(i); }); if (list.length) choose(list[(list.indexOf(act) + 1) % list.length]); }); }); choose(0); } else { act = 0; wire(); }
          },
          update: function (dt) { if (got === n) return; left -= dt; bar(left / sec); if (note > 0 && (note -= dt) <= 0) rule(RULE[0], RULE[1]); if (left <= 0) done(false, 'หาของไม่ครบ มันเลยเอาเราไปแทน'); },
          draw: function (a, dt, dn) {
            var land = W > H && H <= 540; a = land ? { x: 0, y: 0, w: W * .34, h: H } : { x: 0, y: 0, w: W, h: H - Math.max(H * .72, Math.min(H * .84, 460)) }; q += (1 - clamp(left / sec, 0, 1) - q) * Math.min(1, dt * 3); if (got === n) q *= .9;
            shaft(a, { light: .84 - .3 * q, led: ledDown(got / n) }); var h = land ? a.h * (.7 + .4 * q) : a.h * (1.5 + 1.1 * q); // ก้มหน้าก้มตาหาของ ซ้ายทีขวาที แล้วเข้ามาใกล้ขึ้น
            c.save(); c.beginPath(); c.rect(a.x, a.y, a.w, a.h); c.clip(); A.ghost(c, 'seek', run.mode, a.x + a.w / 2 + Math.sin(time * .9) * a.w * .16 * (1 - q), a.y + (land ? a.h * (1 + .1 * q) : a.h * .2 + h * .86), h, { r: Math.sin(time * .9 + 1) * .07 }); c.restore(); creep(q, dt);
          } };
      }
    };

    // มือของเราเอง r = ซีดแค่ไหน 0 ถึง 1  up = ยกขึ้นมาดูแค่ไหน
    function hands(a, r, up) {
      var kid = run.mode === 'kid', L = kid ? [226, 240, 252] : [132, 146, 142], sk = A.mix([224, 172, 134], L, r), dk = A.mix([120, 74, 52], kid ? [110, 134, 170] : [26, 34, 34], r), u = Math.min(a.h * .2, a.w * .15) * (1 + up * .7);
      c.save();
      [-1, 1].forEach(function (s) {
        var x = a.x + a.w / 2 + s * a.w * (.33 - .1 * up), y = a.y + a.h - u * (.1 + up * 1.6) + Math.sin(time * 2 + s) * 2, q = !kid && r > .45 ? Math.sin(time * 23 + s) * 1.4 * r : 0;
        [[dk, 5], [sk, 0]].forEach(function (k) {
          A.line(c, [x + s * u * .25, y + u * 2.6, x + s * u * .08, y + u * .3], u * .62 + k[1], k[0]);
          for (var i = 0; i < 4; i++) { var fx = x + s * (i - 1.5) * u * .23, tip = [.62, .8, .84, .66][i]; A.line(c, [fx, y, fx + s * (i - 1.5) * u * .05 + q, y - u * tip * .5, fx + s * (i - 1.5) * u * .02 + q, y - u * tip], u * .19 + k[1], k[0]); }
          A.line(c, [x - s * u * .3, y + u * .3, x - s * u * .62, y - u * .02, x - s * u * .66, y - u * .3], u * .21 + k[1], k[0]); A.oval(c, x, y + u * .14, u * .46 + k[1] / 2, u * .42 + k[1] / 2, k[0]);
        });
        for (var i = 0; i < 4; i++) { var fx = x + s * (i - 1.5) * u * .25 + q, tip = [.62, .8, .84, .66][i]; A.oval(c, fx, y - u * tip - u * .01, u * .06, u * .08, r > .5 && !kid ? '#2a2f33' : A.mix([246, 214, 190], [236, 246, 255], r)); }
      }); c.restore();
    }
    // กลายเป็นผี: มือซีดจนใส เงยหน้าดูกระจกแล้วเจอตัวเอง
    function turned(why, tip) {
      var t = 0, kid = run.mode === 'kid', hit = false; jobs = []; run.deaths++; el.onpointerdown = null; ui.innerHTML = ''; S.ambient(.1); if (!kid) S.play('swell');
      st = { name: 'turn', update: function (dt) { t += dt; run.sec += dt; if (!hit && t > 1.5) { hit = true; S.play(kid ? 'peek' : 'sting'); if (kid) after(.4, function () { S.play('giggle'); }); } }, draw: function () {
        var a = tall(), q = clamp((t - 1.35) / .35, 0, 1); shaft(a, { view: 'mirror', light: kid ? .8 : .6, inside: function (c, x, y, w, h) { if (q > 0) A.face(c, 'me', run.mode, x + w / 2, y + h * (.62 - .06 * q), h * (.62 + .1 * q + Math.max(0, t - 1.7) * .03), { a: q, r: Math.sin(t * 2) * .05 }); } });
        hands({ x: 0, y: 0, w: W, h: H * .94 }, clamp(.5 + t * .5, 0, 1), ease(t / .7) * (1 - q * .7)); if (!kid) vignette(.5 * q);
        if (kid && q > 0) { c.fillStyle = '#f3ead0'; c.font = '700 ' + Math.min(44, W * .11) + 'px "Bai Jamjuree",sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#10302c'; c.strokeText('เราเป็นผีน้อยแล้ว!', W / 2, H * .13); c.fillText('เราเป็นผีน้อยแล้ว!', W / 2, H * .13); }
      } };
      after(3.3, function () { run.deaths--; card(why, tip, 'me'); });
    }

    /* ---------- แพ้ ชนะ ---------- */
    function lose(k, why, tip) {
      var old = st, kid = run.mode === 'kid', dark = kid ? .25 : .45, wait = kid ? .25 : .75 + Math.random() * .65, t = 0; jobs = []; run.deaths++; el.onpointerdown = null; ui.innerHTML = ''; S.ambient(0); if (!kid) S.play('swell');
      st = { name: 'scare', update: function (dt) { t += dt; run.sec += dt; }, draw: function (dt) {
        if (t < wait) { if (t < dark) old.draw(0); c.fillStyle = 'rgba(0,0,0,' + clamp(t / dark, 0, 1) + ')'; c.fillRect(0, 0, W, H); return; } // ไฟดับ เงียบสนิท แล้วค่อยโผล่
        var q = t - wait, b = Math.min(W * 1.15, H * .72); c.fillStyle = kid ? '#12302e' : '#000'; c.fillRect(0, 0, W, H);
        if (kid) { var e = clamp(q / .32, 0, 1), y = 1 - Math.pow(1 - e, 3) * Math.cos(e * 6); A.face(c, k, 'kid', W / 2, H * (1.4 - .88 * y), b * .84, { r: Math.sin(q * 7) * .07 }); c.fillStyle = '#f3ead0'; c.font = '700 ' + Math.min(76, W * .19) + 'px "Bai Jamjuree",sans-serif'; c.textAlign = 'center'; c.fillText('แบร่!', W / 2, H * .19); }
        else { var z = q < .16 ? .25 + q / .16 * 1.05 : 1.3 + q * .22, j = calm ? 0 : Math.max(0, 1 - q) * 13; A.face(c, k, 'full', W / 2 + Math.sin(q * 61) * j, H * .5 + Math.cos(q * 53) * j, b * z, { r: Math.sin(q * 9) * .05 }); var g = c.createRadialGradient(W / 2, H / 2, W * .2, W / 2, H / 2, H * .62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.9)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      } };
      after(wait, function () { S.play('scare'); if (!calm && navigator.vibrate) try { navigator.vibrate(kid ? 60 : [90, 40, 160]); } catch (e) {} });
      after(wait + (kid ? 1.15 : 1.05), function () { run.deaths--; card(why, tip, k); });
    }
    function card(why, tip, k) {
      run.deaths++; save(); var m = run.mode;
      go({ name: 'dead', enter: function () {
        S.ambient(.25); html('<div class="scr over"><h2>' + why + '</h2><p>' + tip + '</p><button type="button" class="btn" data-again>ลองชั้น ' + floor() + ' ใหม่</button><button type="button" class="btn b3" data-quit>กลับหน้าแรก</button></div>');
        $('[data-again]').onclick = function () { cut(chase); }; $('[data-quit]').onclick = function () { cut(title); };
      }, draw: function () {
        A.corridor(c, W, H, { mode: m, dist: 0, len: 30, t: time, light: .6 }); if (k) A.ghost(c, k, m, W / 2 + Math.sin(time) * 5, H * .78, H * .6, { a: .92 }); else { c.fillStyle = 'rgba(0,0,0,.72)'; c.fillRect(0, 0, W, H); A.liftRects(W, H); A.quad(c, [W * .3, H * .1, W * .7, H * .1, W * .58, H * .4, W * .42, H * .4], '#e9c987'); A.quad(c, [W * .42, H * .4, W * .58, H * .4, W * .56, H * .46, W * .44, H * .46], '#8f6d3a'); }
      } });
    }
    function win() {
      var m = run.mode, got = SC.save(m, run.sec) || {}; store(RUN, null); hud(false); S.ambient(.1); var len = A.cam(W, H).stop;
      go({ name: 'win', enter: function () {
        html('<div class="scr over bdw"><div class="ba"><h2>หนีออกมาได้แล้ว!</h2><p>ใช้เวลา ' + clock(run.sec) + (run.deaths ? ' พลาดไป ' + run.deaths + ' ครั้ง' : ' ไม่พลาดเลยสักครั้ง') + '<br><span class="msg" role="status"></span>' + (got.rank ? '<br>ติดอันดับ ' + got.rank + ' ของ' + M().name : '') + '</p>' + (got.rank && SC.asks ? '<label class="nm">ชื่อ <input type="text" maxlength="20" autocomplete="off" enterkeyhint="done" placeholder="ใส่ชื่อ"></label>' : '') + '</div><div class="bb"></div><div class="bc"><button type="button" class="btn b2" data-again>เล่นอีกรอบ</button><button type="button" class="btn b3" data-quit>กลับหน้าแรก</button></div></div>');
        if (got.then) got.then(function (t) { var d = $('.msg'); if (d) d.textContent = t; }); var n = $('.nm input'); SC.board(m, $('.bb'), got.id); if (n) { n.value = SC.name(); n.oninput = function () { SC.rename(m, got.id, n.value); SC.board(m, $('.bb'), got.id); }; n.onkeydown = function (e) { e.stopPropagation(); if (e.key === 'Enter') n.blur(); }; }
        $('[data-again]').onclick = function () { run = { mode: run.mode, i: 0, deaths: 0, sec: 0, seen: [] }; cut(chase); }; $('[data-quit]').onclick = function () { cut(title); };
      }, draw: function () { A.corridor(c, W, H, { mode: 'kid', dist: 0, len: len * .72, t: time, end: 'exit' }); var g = c.createRadialGradient(W / 2, H * .46, 0, W / 2, H * .46, H * .5); g.addColorStop(0, 'rgba(255,236,190,.75)'); g.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } });
    }
    function save() { store(RUN, { mode: run.mode, i: run.i, deaths: run.deaths, sec: run.sec, seen: run.seen }); }

    /* ---------- วนรอบ ---------- */
    function step(dt) {
      time += dt; var list = jobs, now = [];
      list.forEach(function (j) { j.t -= dt; if (j.t <= 0) now.push(j); });
      now.forEach(function (j) { var i = jobs.indexOf(j); if (i >= 0) { jobs.splice(i, 1); j.f(); } });
      if (st && st.update) st.update(dt);
      paint(dt);
    }
    function paint(dt) {
      shake = Math.max(0, shake - dt * 2.6); fadeV += clamp(fadeTo - fadeV, -dt * 3.2, dt * 3.2); fade.style.opacity = fadeV;
      c.save(); if (shake && !calm) c.translate(Math.sin(time * 70) * shake * 9, Math.cos(time * 57) * shake * 7); if (st) st.draw(dt); c.restore(); if (run.mode === 'full' && st && !/title|win|warn|warm|board/.test(st.name)) LG.film(c, W, H, time, st.name === 'scare' ? .25 : 1);
    }
    function frame(ts) { if (dead) return; if (!el.isConnected) return quit(); raf = requestAnimationFrame(frame); var dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; if (!halt) step(dt); }
    function key(e) { if (e.repeat || halt) return; var at = e.composedPath ? e.composedPath()[0] : e.target; if (at.closest && at.closest('button') && (e.key === ' ' || e.key === 'Enter')) { if (st.name !== 'ride') return; if (st.ghost === 'climb') { return; } } if (st && st.key) st.key(e.key); }
    function vis() { S.sleep(document.hidden || !!halt); if (document.hidden) keep(); }
    function playing() { return !!st && !/title|win|warn|board/.test(st.name); }
    function keep() { if (playing() && st.name !== 'warm' && st.name !== 'dead') save(); } // ออกกลางชั้น เวลาที่เล่นไปแล้วต้องไม่หาย
    /* ---------- หยุดเกม: ทุกอย่างในเกมเดินด้วย step() หยุดเรียกก็ค้างอยู่ที่เดิมทั้งเวลา ผี และงานที่ตั้งเวลาไว้ การสลับหน้าหยุดกับหน้ายืนยันอยู่ที่ GameBack.halt ใน assets/back.js ---------- */
    function hold(v) { halt = v; ui.inert = hud0.inert = v; el.classList.toggle('held', v); if (!v) S.init(); S.sleep(v || document.hidden); }
    var hp = document.createElement('div'); hp.className = 'hold'; hp.hidden = true; hp.setAttribute('role', 'dialog'); hp.setAttribute('aria-modal', 'true'); hp.setAttribute('aria-label', 'หยุดเกมอยู่');
    hp.innerHTML = '<div class="scr mid" data-pane="pause"><h2>ลิฟต์หยุดอยู่</h2><p class="rl">เวลาหยุดแล้ว พร้อมเมื่อไรกดเล่นต่อ</p><button type="button" class="btn" data-h="go" data-first>เล่นต่อ</button><div class="duo"><button type="button" class="btn b2" data-snd></button><button type="button" class="btn b2" data-to="again">เริ่มชั้นนี้ใหม่</button><button type="button" class="btn b2" data-h="home">กลับสู่เมนูหลัก</button><button type="button" class="btn b2" data-h="quit">ออกเกม</button></div></div>' +
      '<div class="scr mid" data-pane="sure" hidden><h2>จะออกจากลิฟต์เลยไหม</h2><p class="rl">ออกแล้วจะกลับไปหน้ารวมเกม</p><button type="button" class="btn" data-h="stay" data-first>เล่นต่อ</button><button type="button" class="btn b2" data-h="out">ยืนยัน</button></div>' +
      '<div class="scr mid" data-pane="again" hidden><h2>เริ่มชั้นนี้ใหม่ไหม</h2><p class="rl">เวลาที่เล่นไปแล้วยังนับต่อ</p><button type="button" class="btn" data-h="stay" data-first>ยกเลิก</button><button type="button" class="btn b2" data-h="again">เริ่มใหม่</button></div>';
    hp.onpointerdown = function (e) { e.stopPropagation(); }; // ผีตาบอดฟังการแตะทั้งจอ แตะหน้าหยุดต้องไม่นับ
    el.appendChild(hp); var page = window.GameBack.halt(hp, { go: function () { hold(false); }, stay: function () { hold(false); }, home: menu, again: function () { hold(false); jobs = []; fadeV = 1; fadeTo = 0; if (st.name === 'warm') warm(); else chase(); } }), snd = hp.querySelector('[data-snd]');
    snd.onclick = function () { S.mute(!S.muted()); muteIcon(); };
    // ปุ่ม Back ของ Android ดูความหมายของค่าที่คืนใน assets/back.js
    function back() {
      if (page.on) { page.back(); return 'step'; }
      if (st.name === 'title') { hold(true); page.ask(); return 'step'; }
      if (playing() && st.name !== 'dead') { keep(); hold(true); page.open(); return 'step'; }
      jobs = []; cut(title); return 'step'; // คำเตือน สกอร์บอร์ด แพ้ ชนะ: กลับหน้าแรกเหมือนปุ่มในหน้านั้น
    }
    function menu() { hold(false); jobs = []; fadeV = 1; fadeTo = 0; title(); }
    function quit() { if (dead) return; keep(); dead = true; cancelAnimationFrame(raf); S.ambient(0); document.removeEventListener('visibilitychange', vis); window.removeEventListener('keydown', key); ro.disconnect(); el.remove(); }
    function muteIcon() { snd.textContent = S.muted() ? 'เปิดเสียง' : 'ปิดเสียง'; mute.innerHTML = S.muted() ? ICON.off : ICON.on; mute.setAttribute('aria-label', S.muted() ? 'เปิดเสียง' : 'ปิดเสียง'); }
    mute.onclick = function () { S.init(); S.mute(!S.muted()); muteIcon(); }; muteIcon();
    out.onclick = function () { S.ambient(0); opt.onExit(); };
    home.onclick = function () { keep(); cut(title); };
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('visibilitychange', vis); window.addEventListener('keydown', key);
    var ro = new ResizeObserver(size); ro.observe(el); el.addEventListener('pointerdown', function () { if (!halt) S.init(); }, true); // เบราว์เซอร์ให้เริ่มเสียงได้หลังแตะเท่านั้น
    size(); title(); if (opt.resume && saved()) resume(saved()); raf = requestAnimationFrame(frame);
    quit.playing = playing; quit.back = back;
    quit.peek = function () { return { state: st, run: run, name: st && st.name, start: function (m, i, k) { run = { mode: m, i: i, deaths: 0, sec: 0, seen: [] }; S.mode(m); if (k) { hud(true); go(ride(k)); } else chase(); } }; }; // ไว้ทดสอบเท่านั้น
    return quit;
  };
})();
