/* ACP-Tutor — static SPA (รุ่น 2 ธ.ค. 2569)
   เนื้อหาโหลดจาก data/*.json ตอนเปิดเว็บ (ดู docs/content-spec.md) ไม่มีอะไรฝังในโค้ด
   - data/index.json (GitHub Action สร้าง) บอกว่ามีไฟล์ไหน + hash ใช้ทำ ?v= ให้โหลดใหม่เฉพาะไฟล์ที่เปลี่ยน
   - เข้าใช้ด้วยชื่อเล่นภาษาอังกฤษ + รหัส 4 หลัก ตรวจที่ Apps Script ทุกครั้งที่เปิดเว็บ (สิทธิ์ VIP มาจากชีต)
   - เมนู VIP (ทบทวนบทเรียน ข้อที่เคยผิด ผลล่าสุด) ตรวจสิทธิ์ก่อนเปิดทุกหน้า คนที่ไม่ใช่ VIP เข้าลิงก์ตรงก็กลับหน้าแรก
   - Admin = ชื่อ Pyte (เห็นเฉลย ไม่ส่งคะแนน มีหน้า #/admin ติ๊ก VIP) */
(function () {
  'use strict';
  var CFG = window.SITE_CONFIG || { sheetUrl: '' };
  // 2 ภาษา (assets/lang.js): tl(ข้อความไทย, ค่า)  = ข้อความตามภาษาที่เลือก, K = ค่าคงที่ที่ไปแปลตอนแสดง, nm(o) = ชื่อชั้น/ช่วง/เกมตามภาษา
  // ค่าที่ส่งขึ้นชีตหรือใช้เป็นกุญแจเก็บคะแนน (kind, logSubject, names) เป็นไทยเสมอ ห้ามครอบด้วย tl
  var LANG = window.LANG, tl = LANG.t, nm = LANG.name, K = function (s) { return s; };
  function nm2(o) { return LANG.get() === 'en' ? o.name : o.en; } // ชื่ออีกภาษา ขึ้นเป็นบรรทัดเล็ก
  function yr(y) { return LANG.get() === 'en' && Number(y) > 2400 ? Number(y) - 543 : y; } // ปีการศึกษา พ.ศ. → ค.ศ.
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- เชื่อม Apps Script ---------- */
  function api(action, params) {
    if (!CFG.sheetUrl || !window.fetch) return Promise.reject(new Error('offline'));
    var q = 'action=' + encodeURIComponent(action);
    Object.keys(params || {}).forEach(function (k) { if (params[k] != null) q += '&' + k + '=' + encodeURIComponent(params[k]); });
    return Promise.race([
      fetch(CFG.sheetUrl + (CFG.sheetUrl.indexOf('?') < 0 ? '?' : '&') + q).then(function (r) { return r.json(); }),
      new Promise(function (_, no) { setTimeout(function () { no(new Error('timeout')); }, 15000); })
    ]);
  }
  function postSheet(obj) {
    if (!CFG.sheetUrl || !window.fetch) return;
    try { fetch(CFG.sheetUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(obj) }); } catch (e) {}
  }
  function pinHash(nick, pin) {
    var txt = String(nick).trim().toLowerCase() + '|' + pin + '|acp-tutor';
    if (!window.crypto || !crypto.subtle || !window.TextEncoder) return Promise.reject(new Error('nocrypto'));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }

  /* ---------- ผู้ใช้ (session ในเครื่อง ตรวจกับชีตทุกครั้งที่เปิดเว็บ) ---------- */
  var SESS = 'acp:sess', me = lsGet(SESS, null), checked = false;
  // ผู้มาเยือน (เด็กโรงเรียนอื่น): เล่นได้เฉพาะเกม ไม่มีบัญชี ไม่บันทึกคะแนน { nick, age, school, grade } ถามครั้งเดียวต่อเครื่อง ใช้เมื่อไม่ได้เข้าสู่ระบบเท่านั้น
  var GUEST = 'acp:guest', FREE = K('เล่นเกมสื่อการสอนฟรี'), guest = lsGet(GUEST, null);
  function kid() { return me ? me.nick : ''; }
  function isVip() { return !!(me && (me.vip || me.admin)); }
  function isAdmin() { return !!(me && me.admin); }
  function isParent() { return isAdmin(); } // admin เห็นเฉลยทุกที่ และไม่ส่งคะแนน
  function setMe(r, h) {
    me = { nick: r.nick, h: h || (me && me.h), vip: !!r.vip, admin: !!r.admin, year: r.year, grade: r.grade || '', room: r.room || 0,
      lastGrade: r.lastGrade || '', lastYear: r.lastYear || 0, needEnroll: !!r.needEnroll, needReal: !!r.needReal, rb: r.rb || '', real: r.real || '', v: r.v || 2, show: !!r.show }; // v = รุ่นของ Apps Script, show = เพื่อนเห็นชื่อจริงได้
    lsSet(SESS, me); lsSet('acp:lastNick', me.nick);
    return me;
  }
  function logout() { me = null; discOk = false; NAMES = GR = null; lsSet(SESS, null); scoreCache = {}; location.hash = '#/login'; }
  function auth() { return { nick: me.nick, pin: me.h }; }
  function withAuth(o) { var a = auth(); for (var k in o) a[k] = o[k]; return a; }
  // ตรวจ session กับชีต (ครั้งแรกที่เปิดเว็บ) ออฟไลน์: ใช้ข้อมูลเดิมในเครื่อง
  function checkMe() {
    if (!me || checked) return Promise.resolve(me);
    return api('login', auth()).then(function (r) {
      checked = true;
      if (r && r.r === 'ok') return setMe(r, me.h);
      if (r && (r.r === 'bad' || r.r === 'nouser' || r.r === 'nopin')) { me = null; lsSet(SESS, null); }
      return me;
    }, function () { checked = true; return me; });
  }
  window.SiteLog = logResult; window.SiteKid = kid; window.SiteParent = isParent;

  /* ---------- ข้อมูลจาก JSON ---------- */
  var cache = {};
  function load(path, ver) {
    var key = path + (ver ? '?v=' + ver : '');
    if (cache[key]) return Promise.resolve(cache[key]);
    return fetch(key, { cache: ver ? 'default' : 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' ' + r.status);
      return r.json();
    }).then(function (j) { cache[key] = j; return j; });
  }
  var IDX = null, CAT = null;
  function boot() {
    if (CAT) return Promise.resolve();
    return load('data/index.json').then(function (idx) {
      IDX = idx;
      return load('data/catalog.json', idx.catalog);
    }).then(function (cat) { CAT = cat; });
  }
  function gradeOf(id) { return (CAT.grades || []).filter(function (g) { return g.id === id; })[0] || { id: id, name: id, icon: '', color: '#4C6EF5' }; }
  function periodOf(id) { return (CAT.periods || []).filter(function (p) { return p.id === id; })[0] || { id: id, name: id, icon: '' }; }
  function hasContent(g, p) { var v = IDX.periods[g] && IDX.periods[g][p]; return !!v && ((IDX.source || {})[g] || {})[p] !== 'outline'; } // ไฟล์ที่มีแค่หัวข้อ (source: outline) ไม่นับ
  function contentPeriods(g) { return (CAT.periods || []).map(function (p) { return p.id; }).filter(function (p) { return hasContent(g, p); }); }
  function contentGrades() { return (CAT.grades || []).map(function (g) { return g.id; }).filter(function (g) { return contentPeriods(g).length; }); }

  /* ปีการศึกษา (พ.ศ.): พ.ค.–ธ.ค. = ปีนี้, ม.ค.–เม.ย. = ปีที่แล้ว (ตรงกับ Code.gs) */
  function bkk() { return new Date(Date.now() + 7 * 3600e3); } // เวลาไทย (อ่านด้วย getUTC*)
  function acadYear() { var d = bkk(); return (d.getUTCMonth() >= 4 ? d.getUTCFullYear() : d.getUTCFullYear() - 1) + 543; }
  function todayStr() { return bkk().toISOString().slice(0, 10); }
  /* ตารางสอบ: ไฟล์ปี Y ใช้ได้ถึงสิ้น ก.พ. ของ ค.ศ. Y−543+1 มีหลายไฟล์ใช้ปีมากสุด */
  var EXY = ''; // ปีการศึกษาของตารางสอบที่ใช้อยู่
  function examsFile() {
    var today = todayStr();
    var ys = Object.keys(IDX.exams || {}).map(Number).filter(function (y) { return today < (y - 542) + '-03-01'; }).sort(function (a, b) { return b - a; });
    if (!ys.length) return Promise.resolve(null);
    EXY = ys[0];
    return load('data/exams/' + ys[0] + '.json', IDX.exams[ys[0]]).catch(function () { return null; });
  }
  function examList(ex, g, p) { return (ex && ex[g] && ex[g][p]) || []; }
  function examAt(x) { return Date.parse(x.date + 'T' + (x.time || '23:59') + ':00+07:00'); }
  // ช่วงสอบเริ่มต้นของชั้น: ช่วงที่ยังสอบไม่เสร็จและใกล้ที่สุดตามตารางสอบ ไม่มีตาราง = เดาจากเดือน
  function defaultPeriod(g, ex) {
    var ps = contentPeriods(g); if (!ps.length) return '';
    var today = todayStr(), best = null;
    ps.forEach(function (p) {
      var l = examList(ex, g, p); if (!l.length) return;
      var last = l.reduce(function (a, x) { return x.date > a ? x.date : a; }, ''), first = l.reduce(function (a, x) { return !a || x.date < a ? x.date : a; }, '');
      if (last >= today && (!best || first < best.first)) best = { p: p, first: first };
    });
    if (best) return best.p;
    var d = bkk(), m = d.getUTCMonth() + 1, day = d.getUTCDate();
    var guess = m >= 5 && m <= 7 ? 't1-mid' : m >= 8 && m <= 10 ? 't1-final' : (m === 11 || (m === 12 && day <= 25)) ? 't2-mid' : 't2-final';
    var order = (CAT.periods || []).map(function (p) { return p.id; }), gi = order.indexOf(guess);
    if (ps.indexOf(guess) >= 0) return guess;
    var before = ps.filter(function (p) { return order.indexOf(p) <= gi; });
    return before.length ? before[before.length - 1] : ps[0];
  }
  function lvlKey() { return 'acp:lvl:' + String(kid()).toLowerCase(); }
  // ระดับที่กำลังดู {g, p}: เลือกเองที่หัวเว็บ ไม่งั้นใช้ชั้นของปีนี้ + ช่วงสอบเริ่มต้น
  function level(ex) {
    var L = lsGet(lvlKey(), null);
    if (L && L.y === acadYear() && hasContent(L.g, L.p)) return L;
    var g = (me && (me.grade || me.lastGrade)) || '';
    if (!g) g = ((CAT.grades || []).filter(function (x) { return contentPeriods(x.id).length; })[0] || {}).id || ''; // admin ไม่มีชั้น: เปิดชั้นแรกที่มีเนื้อหา
    if (!contentPeriods(g).length) return { g: g, p: '', none: true };
    return { g: g, p: defaultPeriod(g, ex) };
  }
  var UPD = {}; // บทที่แก้โจทย์: 'sid/cid' → เวลา (ms) จาก chapter.updated
  function loadCtx(gid, pid) {
    if (!hasContent(gid, pid)) return Promise.resolve(null);
    return Promise.all([load('data/' + gid + '/' + pid + '.json', IDX.periods[gid][pid]), examsFile()]).then(function (res) {
      var d = res[0], ex = res[1];
      UPD = {};
      (d.subjects || []).forEach(function (s) { (s.chapters || []).forEach(function (c) { if (c.updated) UPD[s.id + '/' + c.id] = Date.parse(c.updated) || 0; }); });
      return { g: gradeOf(gid), p: periodOf(pid), d: d, ex: examList(ex, gid, pid), exYear: EXY, y: acadYear() };
    });
  }
  function curCtx() {
    return examsFile().then(function (ex) {
      var L = level(ex);
      if (L.none) return { none: true, g: gradeOf(L.g || 'p1') };
      return loadCtx(L.g, L.p);
    });
  }
  // วิชาเรียงตามวัน-เวลาสอบ (สอบก่อนอยู่ก่อน) ไม่มีตาราง = เรียงตามชื่อ
  function orderedSubjects(ctx) {
    var at = {};
    (ctx.ex || []).forEach(function (x) { at[x.subject] = examAt(x); });
    return (ctx.d.subjects || []).slice().sort(function (a, b) {
      var x = at[a.id], y = at[b.id];
      if (x != null && y != null && x !== y) return x - y;
      if (x != null && y == null) return -1;
      if (y != null && x == null) return 1;
      return String(a.name).localeCompare(String(b.name), 'th');
    });
  }
  var TH_MON = [K('ม.ค.'), K('ก.พ.'), K('มี.ค.'), K('เม.ย.'), K('พ.ค.'), K('มิ.ย.'), K('ก.ค.'), K('ส.ค.'), K('ก.ย.'), K('ต.ค.'), K('พ.ย.'), K('ธ.ค.')];
  function thDate(iso) { var p = String(iso).split('-'); return Number(p[2]) + ' ' + tl(TH_MON[Number(p[1]) - 1]); }
  function classText(g, room) { var G = gradeOf(g); return nm(G) + (room ? '/' + room : ''); }

  var app = document.getElementById('app');
  var crumbs = document.getElementById('crumbs');
  var KEYS_TH = ['ก', 'ข', 'ค', 'ง', 'จ'], KEYS_EN = ['a', 'b', 'c', 'd', 'e'];
  function keysFor(lang) { return lang === 'en' ? KEYS_EN : KEYS_TH; }
  var TABS = [
    { id: 'slides', label: K('🎞️ สไลด์'), need: 'slides' },
    { id: 'explain', label: K('📖 อธิบาย') },
    { id: 'games', label: K('🎮 เกม'), chap: 'games' },
    { id: 'mindmap', label: '🧠 Mindmap' },
    { id: 'summary', label: K('📝 สรุป') },
    { id: 'quiz', label: K('✏️ แบบฝึกหัด') },
    { id: 'answers', label: K('🔑 เฉลย') }
  ];
  var quiz = null; // current quiz state

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // allow **bold** in content
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  /* รูปประกอบโจทย์: fig = รูปวาด SVG ใน figs.js, img = รูปถ่าย/ไอคอน ใน assets/story (ใส่ได้หลายรูป พร้อมคำบรรยาย) */
  function figHtml(o) {
    if (!o) return '';
    var h = '', f = o.fig && ((window.FIGS && window.FIGS[o.fig]) || (window.FIGFN && window.FIGFN(o.fig)));
    if (f) h += '<div class="fig">' + f + '</div>';
    if (o.img) {
      h += '<div class="fig pics">' + [].concat(o.img).map(function (p) {
        if (typeof p === 'string') p = { src: p };
        var src = /^(assets|https?:)\//.test(p.src) ? p.src : 'assets/story/' + p.src;
        return '<figure><img src="' + esc(src) + '" alt="' + esc(p.cap || '') + '" loading="lazy">' + (p.cap ? '<figcaption>' + esc(p.cap) + '</figcaption>' : '') + '</figure>';
      }).join('') + '</div>';
    }
    return h;
  }
  function plain(s) { return String(s == null ? '' : s).replace(/\*\*/g, ''); }


  /* ---------- หน้าตา: ใช้หน้าตาเดียวกันทั้งเว็บ (ไปท์: style VIP กับฝึกทำแบบฝึกหัดไปทางเดียวกัน) ---------- */
  function pmode() { return true; }
  function ic() { return ''; }
  // หน้าทำข้อสอบ/เนื้อหา/เกมคิดเลข ใช้ style.css
  function render(html, keep) {
    clearTimeout(loadT);
    app.classList.remove('u'); document.body.classList.add('deep');
    document.body.classList.toggle('playing', html.indexOf('class="ar-side"') >= 0);
    app.innerHTML = html;
    fitGame();
    if (!keep) window.scrollTo(0, 0);
    fitBooks();
    var first = app.querySelector('[data-autofocus]') || app.querySelector('.tile,.btn,.choice');
    if (first && matchMedia('(min-width:1600px)').matches) first.focus({ preventScroll: !!keep });
  }
  // มือถือ: ระหว่างเล่นเกมแบบเดิม ย่อภาพโจทย์จนโจทย์ ภาพ และแป้นตอบอยู่ในจอเดียว (คู่กับ body.playing ใน style.css) ย่อได้ถึงขนาดที่ยังอ่านออก
  var COMPACT = matchMedia('(max-width:699px),(max-height:500px)');
  function fitGame() {
    if (!document.body.classList.contains('playing')) return;
    var root = document.documentElement, H = window.innerHeight, play = app.querySelector('.ar-play'), pics = [].slice.call(app.querySelectorAll('.sg-scene svg')).filter(function (v) { return !v.closest('button'); }), i;
    function over() { return root.scrollHeight - H; }
    function wide() { var l = app.querySelector('.ld-layout'), w = l.querySelector('.ld-wrap'); return l.scrollWidth > l.clientWidth + 1 || w && w.getBoundingClientRect().right > l.getBoundingClientRect().right + 1; }
    play.style.removeProperty('--fs'); play.style.minHeight = ''; pics.forEach(function (v) { v.style.maxHeight = ''; });
    if (!COMPACT.matches) return;
    play.style.minHeight = Math.floor(H - (play.getBoundingClientRect().top + window.pageYOffset) - 6) + 'px'; // แป้นตอบชิดล่างจอ อยู่ที่เดิมทุกขั้น
    if (app.querySelector('.ld-grid')) {
      play.classList.toggle('tb-low', !!app.querySelector('.ar-scratch,.hs-grid')); // ตารางเตี้ย (คูณ หารสั้น) วางสูตรคูณไว้ข้างล่าง 3 คอลัมน์ หารยาวตารางสูงวางไว้ข้างๆ
      for (var t = 0; t < 2; t++) { // รอบสอง: ตารางสูตรคูณสูงเกิน ย่อตัวหนังสือในตาราง
        play.classList.toggle('tb-tight', !!t);
        for (i = 34; i >= (t ? 16 : 20); i--) { play.style.setProperty('--fs', i + 'px'); if (over() <= 0 && !wide()) return; }
      }
    }
    for (i = 0; i < 8 && pics.length && over() > 0; i++) {
      var hs = pics.map(function (v) { return v.getBoundingClientRect().height; }), sum = Math.max.apply(null, hs), k = Math.max(.5, 1 - over() / sum);
      pics.forEach(function (v, j) { v.style.maxHeight = Math.max(Math.min(hs[j], pics.length < 2 ? 72 : v.hasAttribute('data-zoom') ? 78 : 64), Math.floor(hs[j] * k)) + 'px'; });
    }
  }
  window.addEventListener('resize', fitGame);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fitGame);
  // เกมแบบเดิมวาดทั้งหน้าใหม่ทุกครั้งที่กด: ระหว่างเล่น (.ar-side = โจทย์กับแป้นตอบ) แป้นต้องอยู่ที่เดิมบนจอ เปลี่ยนหน้า (เมนู เล่น ผลรอบ) ค่อยขึ้นบนสุด
  function renderGame(html) {
    function at(s) { var e = app.querySelector(s); return e && e.getBoundingClientRect(); }
    var y = window.pageYOffset, side = at('.ar-side'), pad = at('.ar-side .keypad'), next = at('[data-next]'), head = document.getElementById('top');
    var bar = Math.max(0, head ? head.getBoundingClientRect().bottom : 0) + 8, keep = side && html.indexOf('class="ar-side"') >= 0;
    render(html, keep);
    if (!keep) return;
    var side2 = at('.ar-side'), pad2 = pad && at('.ar-side .keypad');
    if (side.top > window.innerHeight - 40 || side.bottom < bar) window.scrollTo(0, y); // กำลังดูภาพโจทย์อยู่ ช่องตอบอยู่นอกจอ
    else window.scrollBy(0, pad2 ? pad2.top - pad.top : side2.top - side.top);
    var d = at('.ar-side').top - bar; if (d < 0 && side.top >= bar) window.scrollBy(0, d); // คำใบ้ดันโจทย์ขึ้นไปใต้เมนู
    d = !next && at('[data-next]'); if (d && d.bottom + 12 > window.innerHeight) window.scrollBy(0, d.bottom + 12 - window.innerHeight); // จบข้อแล้วเห็นปุ่ม "ข้อถัดไป"
  }
  // หน้าแบบใหม่ ใช้ ui.css keep = วาดหน้าเดิมซ้ำ ไม่เลื่อนกลับขึ้นบน
  function page(html, keep) {
    clearTimeout(loadT);
    var x = app.querySelector('.u-rail'), left = x ? x.scrollLeft : 0;
    app.classList.add('u'); document.body.classList.remove('deep', 'playing');
    app.innerHTML = html;
    if (!keep) window.scrollTo(0, 0);
    var r = app.querySelector('.u-rail'), on = r && r.querySelector('[aria-current]');
    if (r) { r.scrollLeft = left; if (on) { var a = on.getBoundingClientRect(), b = r.getBoundingClientRect(); if (a.left < b.left || a.right > b.right) r.scrollLeft += a.left - b.left - 16; } }
  }
  function notFound() {
    setCrumbs([]);
    render('<div class="qintro"><h2>' + tl('ไม่พบหน้านี้') + '</h2><p class="sub">' + tl('ลิงก์อาจเก่าแล้ว หรือยังไม่มีเนื้อหา') + '</p><a class="btn" href="#/">' + tl('กลับหน้าแรก') + '</a></div>');
  }
  // บอกว่ากำลังโหลดเมื่อนานเกิน 0.25 วินาที หน้าจะได้ไม่กะพริบ
  var loadT = 0;
  function loading(msg) { clearTimeout(loadT); loadT = setTimeout(function () { app.innerHTML = '<p class="loading">' + esc(msg || tl('กำลังโหลด…')) + '</p>'; }, 250); }
  function failed(err) {
    render('<div class="qintro"><h2>' + tl('โหลดไม่สำเร็จ') + '</h2><p class="sub">' + esc(err && err.message || tl('ตรวจอินเทอร์เน็ตแล้วลองใหม่')) + '</p><div class="actions" style="justify-content:center"><button class="btn" data-reload>' + tl('ลองใหม่') + '</button></div></div>');
    var b = app.querySelector('[data-reload]'); if (b) b.onclick = function () { route(); };
  }
  // สีประจำวิชามาจาก JSON (subject.color) ใส่เป็นตัวแปร --sc ให้ CSS ใช้
  function scStyle(s) { return ' style="--sc:' + esc((s && s.color) || '#4C6EF5') + '"'; }
  function subjectOf(ctx, sid) { return (ctx.d.subjects || []).filter(function (s) { return s.id === sid; })[0] || null; }
  function chapterOf(s, cid) { return (s.chapters || []).filter(function (c) { return c.id === cid; })[0] || null; }
  // บทที่ inExam: false และบท level2 ไม่สุ่มเข้าข้อสอบรวม Lv1 (spec 4.4)
  function examChapters(s) { return (s.chapters || []).filter(function (c) { return c.inExam !== false && !c.level2; }); }
  function examQCount(s) { return examChapters(s).reduce(function (n, c) { return n + (c.quiz || []).length; }, 0); }
  function crumbsFor(ctx, s, extra) {
    return [{ label: tl('หน้าแรก'), href: '#/' }].concat(s ? [{ label: s.name, href: '#/s/' + s.id }] : [], extra || []);
  }

  /* ---------- คะแนน ---------- */
  function logResult(rec) {
    if (isParent() || !kid()) return; // admin ไม่บันทึกคะแนน
    var h = lsGet('history', []); h.push(rec); if (h.length > 300) h = h.slice(-300); lsSet('history', h);
    var out = {}; for (var k in rec) out[k] = rec[k];
    // ใส่ ' นำหน้าเลขข้อที่ผิด ให้ชีตเก็บเป็นข้อความ ไม่งั้น "3, 12" จะกลายเป็นวันที่
    if (out.wrong && String(out.wrong).charAt(0) !== "'") out.wrong = "'" + out.wrong;
    out.pin = me && me.h; // Code.gs ตรวจว่าเป็นเจ้าของชื่อจริงก่อนบันทึก
    postSheet(out);
    scoreCache = {};
  }
  function scoreKey(g, p, s) { return 'score:' + String(kid()).toLowerCase() + ':' + acadYear() + ':' + g + ':' + p + ':' + s; }
  function getScore(g, p, s) { return lsGet(scoreKey(g, p, s), null); }
  function saveScore(g, p, s, right, total) {
    var old = getScore(g, p, s);
    lsSet(scoreKey(g, p, s), { last: right, best: old && old.best > right ? old.best : right, total: total, at: Date.now() });
  }
  /* บทที่แก้โจทย์ (chapter.updated ใน JSON): คนที่ทำก่อนเวลานั้นขึ้นป้าย "อัปเดตแบบฝึกหัด" จนกว่าจะทำใหม่ */
  function updAt(id) { return UPD[id] || 0; }
  function needRedo(id, t) { var u = updAt(id); return !!u && !(t >= u); }

  function setCrumbs(list) {
    crumbs.innerHTML = list.map(function (c, i) {
      return (i ? '<span class="sep">›</span>' : '') + (c.href ? '<a href="' + c.href + '">' + esc(c.label) + '</a>' : '<span>' + esc(c.label) + '</span>');
    }).join('');
  }

  // Make each story book exactly one screen tall (below the sticky tabs) and shrink a page's text until it fits.
  function fitPage(pg, maxZ) {
    var tx = pg.querySelector('.ptext'); if (!tx) return;
    var was = pg.style.display, vis = pg.style.visibility;
    if (!pg.classList.contains('on')) { pg.style.display = 'flex'; pg.style.visibility = 'hidden'; }
    pg.style.overflowY = ''; tx.style.zoom = '';
    var art = pg.querySelector('.art'), cs = getComputedStyle(pg);
    var inner = pg.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var room = art ? inner * 0.66 : inner, z = 1;
    while (z > 0.5 && (tx.getBoundingClientRect().height > room || pg.scrollHeight > pg.clientHeight + 1)) { z -= 0.06; tx.style.zoom = z.toFixed(2); }
    if (pg.scrollHeight > pg.clientHeight + 1) pg.style.overflowY = 'auto';
    pg.style.display = was; pg.style.visibility = vis;
  }
  function fitBooks() {
    var books = document.querySelectorAll('.book'); if (!books.length) return;
    var tabs = document.querySelector('.ctabs'), top = 0;
    if (tabs && getComputedStyle(tabs).position === 'sticky') top = tabs.offsetHeight + (parseFloat(getComputedStyle(tabs).top) || 0);
    [].forEach.call(books, function (bk) {
      var full = document.fullscreenElement || document.webkitFullscreenElement;
      if (!full) { bk.style.height = Math.max(340, Math.round(window.innerHeight - top - 14)) + 'px'; bk.style.maxHeight = 'none'; bk.style.minHeight = '0'; }
      else { bk.style.height = ''; bk.style.maxHeight = ''; bk.style.minHeight = ''; }
      [].forEach.call(bk.querySelectorAll('.page'), function (pg) { fitPage(pg); });
    });
  }
  var fitT; function fitSoon() { clearTimeout(fitT); fitT = setTimeout(fitBooks, 150); }
  window.addEventListener('resize', fitSoon);
  document.addEventListener('fullscreenchange', fitSoon);
  document.addEventListener('webkitfullscreenchange', fitSoon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSoon);
  // Turning a page brings the whole book into view, just under the sticky tabs.
  document.addEventListener('click', function (e) {
    var bb = e.target.closest && e.target.closest('.book .bprev, .book .bnext'); if (!bb) return;
    var bk = bb.closest('.book'), tabs = document.querySelector('.ctabs'), top = tabs && getComputedStyle(tabs).position === 'sticky' ? tabs.getBoundingClientRect().bottom : 0, r = bk.getBoundingClientRect();
    if (r.top < top - 2 || r.bottom > window.innerHeight + 2) window.scrollBy({ top: r.top - top - 6, behavior: 'smooth' });
  });

  var SPEECH_RATE = 0.9;
  /* ความเร็วเสียง: ผู้ใช้เลือกเองได้ จำไว้ในเครื่อง คูณกับความเร็วพื้นฐานของแต่ละหน้า */
  var SPEEDS = [{ f: 0.75, t: K('🐢 ช้า') }, { f: 1, t: K('🔈 ปกติ') }, { f: 1.25, t: K('🐇 เร็ว') }, { f: 1.5, t: K('🚀 เร็วมาก') }];
  function speedIdx() { var i = 1; try { i = parseInt(localStorage.getItem('speechSpeed'), 10); } catch (e) {} return (i >= 0 && i < SPEEDS.length) ? i : 1; }
  /* คำย่อภาษาไทยที่เสียงอ่านเครื่องอ่านผิด (เช่น พ.ศ. อ่านเป็น "พอ-พาน สอ-สา-ลา") เปลี่ยนเป็นคำอ่านก่อนพูด */
  var TH_ABBR = [
    [/พ\.\s?ศ\./g, 'พอศอ'], [/ค\.\s?ศ\./g, 'คอศอ'], [/ร\.\s?(\d+)/g, 'รัชกาลที่ $1'],
    [/ม\.ค\./g, 'มกราคม'], [/ก\.พ\./g, 'กุมภาพันธ์'], [/มี\.ค\./g, 'มีนาคม'], [/เม\.ย\./g, 'เมษายน'],
    [/พ\.ค\./g, 'พฤษภาคม'], [/มิ\.ย\./g, 'มิถุนายน'], [/ก\.ค\./g, 'กรกฎาคม'], [/ส\.ค\./g, 'สิงหาคม'],
    [/ก\.ย\./g, 'กันยายน'], [/ต\.ค\./g, 'ตุลาคม'], [/พ\.ย\./g, 'พฤศจิกายน'], [/ธ\.ค\./g, 'ธันวาคม'],
    [/ป\.\s?(\d)/g, 'ประถม $1']
  ];
  /* ช่องเติมคำ ___ : อ่านว่า blank (ภาษาไทยอ่าน "เว้นว่าง") ไม่ให้เครื่องอ่านว่า underscore (ไป๊ 20 ธ.ค.) */
  function blankFix(text, lang) {
    var th = !lang || lang.indexOf('th') === 0;
    return String(text == null ? '' : text).replace(/_{2,}|…{2,}|\.{4,}/g, th ? ' เว้นว่าง ' : ' blank ').replace(/_/g, ' ');
  }
  function sayFix(text, lang) {
    text = blankFix(text, lang).replace(/\u2060/g, '');
    if (lang && lang.indexOf('th') !== 0) return text;
    TH_ABBR.forEach(function (r) { text = text.replace(r[0], r[1]); });
    return text;
  }
  function rateOf(base) { return Math.min(2, (base || SPEECH_RATE) * SPEEDS[speedIdx()].f); }
  window.SayTools = { fix: sayFix, rate: rateOf }; // ให้ book.js (นิทานภาพ) ใช้ความเร็วและคำอ่านเดียวกัน
  // วิชาภาษาอังกฤษ: ตัดคำไทยในโจทย์/ตัวเลือกออกมาอ่านด้วยเสียงไทย ที่เหลืออ่านเสียงอังกฤษ (เช่น "numerator แปลว่า ____")
  function langRuns(text, lang) {
    if (lang.indexOf('en') !== 0 || !/[\u0E00-\u0E7F]/.test(text)) return [{ t: text, l: lang }];
    return String(text).split(/([\u0E00-\u0E7F][\u0E00-\u0E7F\s()\/.,]*[\u0E00-\u0E7F)]|[\u0E00-\u0E7F])/).map(function (t) {
      return { t: t.trim(), l: /[\u0E00-\u0E7F]/.test(t) ? 'th-TH' : lang };
    }).filter(function (r) { return /[A-Za-z0-9\u0E00-\u0E7F]/.test(r.t); });
  }
  // text may be an array: each part is spoken as its own sentence, so there is a pause between them
  function speak(text, lang, rate) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel(); sayReset();
    var parts = [].concat(text).filter(Boolean).reduce(function (a, p) { return a.concat(langRuns(blankFix(p, lang || 'th-TH'), lang || 'th-TH')); }, []);
    var gen = stopShow(parts.length);
    parts.forEach(function (run) {
      var part = run.t;
      var u = new SpeechSynthesisUtterance(sayFix(part, run.l));
      u.lang = run.l;
      u.rate = rateOf(rate);
      u.onend = u.onerror = function () { stopDone(gen); };
      speechSynthesis.speak(u);
    });
  }

  /* ปุ่มหยุดเสียงลอยมุมจอ โผล่เฉพาะตอนกำลังอ่าน ใช้ได้ทุกหน้า */
  var stopGen = 0, stopLeft = 0, stopEl = null;
  function stopBtn() {
    if (!stopEl) {
      stopEl = document.createElement('button');
      stopEl.id = 'stopSay'; stopEl.className = 'stopsay'; stopEl.hidden = true;
      stopEl.addEventListener('click', stopSpeech);
      document.body.appendChild(stopEl);
    }
    stopEl.textContent = tl('⏹ หยุดเสียง');
    return stopEl;
  }
  function stopShow(n) { stopGen++; stopLeft = n; stopBtn().hidden = !n; return stopGen; }
  function stopDone(gen) { if (gen !== stopGen) return; if (--stopLeft <= 0) stopBtn().hidden = true; }
  function stopSpeech() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    sayReset(); stopGen++; stopLeft = 0; stopBtn().hidden = true;
  }

  /* ปุ่มฟังเนื้อเรื่อง: กดอีกครั้งเพื่อหยุด */
  var sayBtn = null;
  function sayReset() {
    if (sayBtn) { sayBtn.textContent = sayBtn.getAttribute('data-label') || tl('🔊 ฟัง'); sayBtn.classList.remove('on'); }
    sayBtn = null;
  }
  function sayToggle(btn, text, lang) {
    if (!('speechSynthesis' in window)) { alert(tl('เครื่องนี้อ่านออกเสียงไม่ได้')); return; }
    var again = sayBtn === btn;
    speechSynthesis.cancel(); sayReset();
    if (again) { stopShow(0); return; }
    var u = new SpeechSynthesisUtterance(sayFix(text, lang || 'en-US'));
    u.lang = lang || 'en-US'; u.rate = rateOf();
    var gen = stopShow(1);
    u.onend = u.onerror = function () { stopDone(gen); if (sayBtn === btn) sayReset(); };
    sayBtn = btn; btn.textContent = tl('⏹ หยุด'); btn.classList.add('on');
    speechSynthesis.speak(u);
  }
  function storyText(s) { return plain(s).replace(/^\s*📖\s*/, ''); }
  function sayButton(text, lang, label) {
    label = label || tl('🔊 ฟัง');
    return '<button class="speak say" data-say="' + esc(storyText(text)) + '" data-lang="' + (lang === 'th' ? 'th-TH' : 'en-US') + '" data-label="' + esc(label) + '">' + esc(label) + '</button>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-say]');
    if (b) sayToggle(b, b.getAttribute('data-say'), b.getAttribute('data-lang'));
  });

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- คำถามและการตรวจ ---------- */
  function isNum(q) { return q.type === 'number'; }
  function norm(v) { return String(v == null ? '' : v).replace(/[\s,]/g, '').replace(/[๐-๙]/g, function (d) { return '๐๑๒๓๔๕๖๗๘๙'.indexOf(d); }).replace(/:/g, '.'); }
  function isRight(q, pick) {
    if (pick === null || pick === undefined || pick === '') return false;
    if (!isNum(q)) return pick === q.answer;
    var p = norm(pick), list = [].concat(q.answer);
    return list.some(function (a) {
      var t = norm(a);
      if (t === p) return true;
      var x = Number(t), y = Number(p);
      return t !== '' && p !== '' && isFinite(x) && isFinite(y) && x === y;
    });
  }
  function answerText(q) {
    if (isNum(q)) return esc([].concat(q.answer)[0]) + (q.unit ? ' ' + esc(q.unit) : '');
    return rich(q.choices[q.answer]);
  }
  function pickText(q, pick) {
    if (pick === null || pick === undefined || pick === '') return tl('ไม่ได้ตอบ');
    if (isNum(q)) return esc(pick) + (q.unit ? ' ' + esc(q.unit) : '');
    return rich(q.choices[pick]);
  }

  function topicHtml(t, color, lang) {
    var listen = t.listen && t.text;
    var h = '<section class="topic" style="--c:' + (color || '#4C6EF5') + '">' +
      (listen ? '<div class="topichead"><h3>' + rich(t.title) + '</h3>' + sayButton(t.text, lang) + '</div>' : '<h3>' + rich(t.title) + '</h3>');
    h += figHtml(t);
    if (t.link) h += '<div class="actions"><a class="btn" href="' + esc(t.link.href) + '">' + esc(t.link.label) + '</a></div>';
    if (t.text) h += '<p>' + rich(t.text) + '</p>';
    if (t.th) h += '<details class="trans"><summary>' + tl('🇹🇭 ดูคำแปล') + '</summary><p>' + rich(t.th) + '</p></details>';
    if (t.points && t.points.length) h += '<ul>' + t.points.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul>';
    if (t.steps && t.steps.length) h += '<ol class="steps">' + t.steps.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ol>';
    if (t.table) {
      h += '<div class="tablewrap"><table class="table"><tr>' + t.table.head.map(function (x) { return '<th>' + rich(x) + '</th>'; }).join('') + '</tr>' +
        t.table.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + rich(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    }
    if (t.examples && t.examples.length) {
      h += t.examples.map(function (ex) {
        var lines = [].concat(ex.lines || ex);
        return '<div class="example"><b>' + rich(ex.title || 'ตัวอย่าง') + '</b><div class="exlines">' + lines.map(function (l) { return '<div>' + rich(l) + '</div>'; }).join('') + '</div></div>';
      }).join('');
    }
    if (t.tip) h += '<div class="tip">💡 ' + rich(t.tip) + '</div>';
    return h + '</section>';
  }

  /* นิทานภาพ: ภาพเยอะ ตัวหนังสือน้อย กด 🔊 ฟังทีละภาพ */
  // พระบรมฉายาลักษณ์โหลดไม่ได้ (ออฟไลน์) ให้แสดงรูปมงกุฎแทน
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('photo') && !t.dataset.fb) { t.dataset.fb = '1'; t.className = 'pic'; t.src = 'assets/story/crown.png'; }
  }, true);
  function storyPics(names, cls) {
    return (names || []).map(function (n) { return '<img class="' + cls + '" src="assets/story/' + esc(n) + '.png" alt="" loading="lazy" width="144" height="144">'; }).join('');
  }
  /* กิจกรรมในหน้านิทาน: เลือกคำเติมช่องว่าง (แตะ ไม่ต้องพิมพ์) และจับคู่ */
  function actsHtml(acts) {
    return '<div class="acts">' + acts.map(function (a) {
      if (a.type === 'match') {
        var n = a.pairs.length, order = a.pairs.map(function (_, i) { return (i * 2 + 1) % n; });
        if (order.some(function (v, i) { return order.indexOf(v) !== i; })) order = a.pairs.map(function (_, i) { return (i + 1) % n; });
        return '<div class="act match">' + (a.q ? '<div class="aq">' + rich(a.q) + '</div>' : '<div class="aq">🔗 แตะซ้าย แล้วแตะขวาที่คู่กัน</div>') +
          '<div class="mcols"><div class="mcol">' + a.pairs.map(function (pr, i) { return '<button class="mb l" data-k="' + i + '">' + rich(pr[0]) + '</button>'; }).join('') + '</div>' +
          '<div class="mcol">' + order.map(function (i) { return '<button class="mb r" data-k="' + i + '" data-say-en="' + esc(plain(/[\u0E00-\u0E7F]/.test(a.pairs[i][1]) && !/[\u0E00-\u0E7F]/.test(a.pairs[i][0]) ? a.pairs[i][0] : a.pairs[i][0] + ' ' + a.pairs[i][1])) + '">' + rich(a.pairs[i][1]) + '</button>'; }).join('') + '</div></div></div>';
      }
      if (a.type === 'order') {
        var ix = a.items.map(function (_, i) { return i; }), sh = shuffle(ix), tries = 0;
        while (ix.length > 1 && sh.join() === ix.join() && tries++ < 5) sh = shuffle(ix);
        return '<div class="act order" data-next="0" data-n="' + a.items.length + '">' +
          '<div class="aq">' + rich(a.q || 'แตะเรียงลำดับ 1, 2, 3 …') + '</div>' + (a.th ? '<div class="ath">' + rich(a.th) + '</div>' : '') +
          '<ol class="oslots">' + a.items.map(function () { return '<li>…</li>'; }).join('') + '</ol>' +
          '<div class="pch">' + sh.map(function (i) { return '<button class="ob" data-k="' + i + '">' + rich(a.items[i]) + '</button>'; }).join('') + '</div></div>';
      }
      if (a.type === 'sort') {
        return '<div class="act sort">' + '<div class="aq">' + rich(a.q || 'แตะว่าอยู่กลุ่มไหน') + '</div>' + (a.th ? '<div class="ath">' + rich(a.th) + '</div>' : '') +
          a.items.map(function (it) {
            return '<div class="srow" data-g="' + it[1] + '"><span class="sit">' + rich(it[0]) + '</span><span class="sbs">' +
              a.groups.map(function (g, gi) { return '<button class="sb" data-g="' + gi + '">' + rich(g) + '</button>'; }).join('') + '</span></div>';
          }).join('') + '</div>';
      }
      var parts = String(a.q).split('___');
      return '<div class="act pick" data-ans="' + a.answer + '" data-full="' + esc(plain(parts.join(a.choices[a.answer]))) + '">' +
        '<div class="aq">' + rich(parts[0]) + '<span class="blank">?</span>' + rich(parts[1] || '') + '</div>' +
        (a.th ? '<div class="ath">' + rich(a.th) + '</div>' : '') +
        '<div class="pch">' + a.choices.map(function (c, i) { return '<button class="pc" data-i="' + i + '">' + esc(c) + '</button>'; }).join('') + '</div></div>';
    }).join('') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var j = e.target.closest && e.target.closest('[data-jump]');
    if (!j) return;
    var el = document.getElementById(j.getAttribute('data-jump'));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  function actSay(t) {
    try { if (!window.speechSynthesis || !t) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); var th = /[\u0E00-\u0E7F]/.test(t); t = sayFix(t, th ? 'th-TH' : 'en-US'); u.text = t; u.lang = th ? 'th-TH' : 'en-US'; u.rate = rateOf(); speechSynthesis.speak(u); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.act .pc, .act .mb, .act .ob, .act .sb');
    if (!b) return;
    var act = b.closest('.act');
    function nope() { b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 600); }
    if (act.classList.contains('order')) {
      if (b.classList.contains('done')) return;
      var nx = +act.getAttribute('data-next');
      if (+b.getAttribute('data-k') === nx) {
        b.classList.add('done'); act.querySelectorAll('.oslots li')[nx].innerHTML = b.innerHTML; act.querySelectorAll('.oslots li')[nx].className = 'ok';
        act.setAttribute('data-next', nx + 1); actSay(plain(b.textContent));
        if (nx + 1 >= +act.getAttribute('data-n')) act.classList.add('alldone');
      } else nope();
      return;
    }
    if (act.classList.contains('sort')) {
      var row = b.closest('.srow');
      if (row.classList.contains('done')) return;
      if (b.getAttribute('data-g') === row.getAttribute('data-g')) {
        row.classList.add('done'); b.classList.add('ok'); actSay(plain(row.querySelector('.sit').textContent + ' ' + b.textContent));
        if (!act.querySelector('.srow:not(.done)')) act.classList.add('alldone');
      } else nope();
      return;
    }
    if (act.classList.contains('pick')) {
      if (act.classList.contains('done')) return;
      if (b.getAttribute('data-i') === act.getAttribute('data-ans')) {
        act.classList.add('done'); b.classList.add('ok');
        act.querySelector('.blank').textContent = b.textContent;
        actSay(act.getAttribute('data-full'));
      } else { b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 600); }
      return;
    }
    if (b.classList.contains('done')) return;
    if (b.classList.contains('l')) { act.querySelectorAll('.mb.l').forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); return; }
    var sel = act.querySelector('.mb.l.sel');
    if (!sel) { b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 500); return; }
    if (sel.getAttribute('data-k') === b.getAttribute('data-k')) {
      sel.classList.remove('sel'); sel.classList.add('done'); b.classList.add('done'); actSay(b.getAttribute('data-say-en'));
      if (!act.querySelector('.mb:not(.done)')) act.classList.add('alldone');
    } else { b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 600); }
  });
  function isGamePanel(p) { return /^🎮/.test(p.chip || ''); }
  function gamesOf(c) {
    var out = (c.games || []).map(function (g) { return { title: g.title, acts: g.acts }; });
    if (c.story) c.story.panels.forEach(function (p) {
      if (isGamePanel(p) && p.acts) out.push({ title: p.chip, text: /^tap the answer\.?$/i.test(plain(p.text || '')) ? '' : p.text, th: p.th, acts: p.acts });
    });
    return out;
  }
  function gamesHtml(c, s) {
    var gs = gamesOf(c);
    return '<section class="games" style="--c:' + (s.color || '#4C6EF5') + '"><h2>' + tl('🎮 เกมในบท ({0} ด่าน)', gs.length) + '</h2><p class="sub">' + tl('แตะชื่อด่านเพื่อเปิดเกม แตะคำตอบได้เลย ไม่ต้องพิมพ์') + '</p>' +
      gs.map(function (g, i) {
        var t = String(g.title || '').replace(/^🎮\s*(เกม|Game)\s*\d+\s*:\s*/i, '').replace(/^ด่าน\s*\d+\s*:\s*/, '');
        return '<details class="game"' + (i ? '' : ' open') + '><summary>' + tl('🎮 ด่าน {0}:', i + 1) + ' ' + rich(t) + '</summary><div class="gbody">' +
          (g.text ? '<p>' + rich(g.text) + '</p>' : '') + (g.th ? '<p class="gth">🇹🇭 ' + rich(g.th) + '</p>' : '') + actsHtml(g.acts) + '</div></details>';
      }).join('') + '</section>';
  }
  document.addEventListener('toggle', function (e) {
    var d = e.target; if (!d.classList || !d.classList.contains('game') || !d.open) return;
    [].forEach.call(document.querySelectorAll('details.game[open]'), function (o) { if (o !== d) o.open = false; });
  }, true);
  function storyHtml(st, s, num) {
    var panels = st.panels.filter(function (p) { return !isGamePanel(p); });
    var S = window.STORY || { photos: {}, svg: {} }, lang = s.lang || 'th', n = panels.length;
    var h = '<section class="story" style="--c:' + (s.color || '#4C6EF5') + '">' +
      '<div class="storyhead"><h2>📖 ' + esc(st.title) + '</h2>' +
      '<button class="speak bookplay" data-bookplay data-label="' + tl('🔊 ฟังทั้งเรื่อง (พลิกหน้าเอง)') + '">' + tl('🔊 ฟังทั้งเรื่อง (พลิกหน้าเอง)') + '</button></div>' +
      (st.intro ? '<p class="sub">' + rich(st.intro) + '</p>' : '') +
      '<div class="book" data-page="0" data-lang="' + (lang === 'th' ? 'th-TH' : 'en-US') + '" aria-roledescription="' + tl('หนังสือภาพ') + '"><div class="bpages">';
    panels.forEach(function (p, i) {
      var art = '', cls = 'art', keys = [].concat(p.photo || []).filter(function (k) { return S.photos[k]; });
      if (keys.length) {
        var credits = [];
        art = keys.map(function (k) {
          var ph = S.photos[k]; if (credits.indexOf(ph.credit) < 0) credits.push(ph.credit);
          return '<div class="ph"><img class="photo" src="' + esc(ph.src) + '" alt="' + esc(ph.alt) + '" loading="lazy" referrerpolicy="no-referrer"></div>';
        }).join('');
        cls += ' gal g' + Math.min(keys.length, 4);
        art = '<div class="' + cls + '">' + art + '</div><div class="credit">' + esc(credits.join(' · ')) + '</div>';
      } else if (p.svg && S.svg[p.svg]) art = '<div class="art' + (p.pics && p.pics.length ? ' withpics' : '') + '">' +
        (p.pics && p.pics.length ? '<div class="pcol">' + storyPics(p.pics.slice(0, 3), 'pic sm') + '</div>' : '') +
        '<div class="psvg">' + S.svg[p.svg] + '</div></div>';
      else if (p.fig) {
        var fg = (window.FIGS && window.FIGS[p.fig]) || (window.FIGFN && window.FIGFN(p.fig)) || '';
        art = '<div class="art">' + (p.pics && p.pics.length ? storyPics(p.pics.slice(0, 1), 'pic sm') : '') + '<div class="psvg fig">' + fg + '</div></div>';
      }
      else if (p.acts && !(p.pics && p.pics.length)) art = '';
      else art = '<div class="art' + (p.acts ? ' small' : '') + '">' + storyPics(p.pics, 'pic') + '</div>';
      var say = p.say || plain(p.text);
      // บทครูสอน (teach): ปุ่มฟังอ่านบทนี้แทนข้อความบนหน้า {…} = อ่านเป็นภาษาอังกฤษ ⏸ = หยุดให้คิด
      h += '<figure class="panel page' + (i ? '' : ' on') + '" data-text="' + esc(storyText(p.teach || say)) + '"' + (p.teach ? ' data-teach' : '') + (i ? ' aria-hidden="true"' : '') + '>' +
        '<div class="pnum">' + tl('หน้า {0}', i + 1) + '</div>' +
        (p.exam === false ? '<div class="ptag extra">' + tl('⭐ เสริม') + '</div>' : '<div class="ptag">' + tl('📝 ออกสอบ') + '</div>') +
        art +
        '<div class="ptext"><div class="chip">' + rich(p.chip) + '</div>' +
        (p.ex && p.ex.length ? '<div class="exrow">' + storyPics(p.ex, 'mini') + '</div>' : '') +
        '<figcaption>' + rich(p.text) + '</figcaption>' +
        (p.th ? '<div class="pth">🇹🇭 ' + rich(p.th) + '</div>' : '') +
        (p.note ? '<div class="pnote">' + rich(p.note) + '</div>' : '') +
        (p.acts ? actsHtml(p.acts) : '') +
        '<div class="psay">' + (p.teach ? '<button class="speak say" data-psay data-label="' + tl('🧑‍🏫 ฟังครูสอน') + '">' + tl('🧑‍🏫 ฟังครูสอน') + '</button> ' + sayButton(say, lang, tl('🔤 อ่านข้อความ')) :
          '<button class="speak say" data-psay data-label="' + tl('🔊 ฟังหน้านี้') + '">' + tl('🔊 ฟังหน้านี้') + '</button>' +
          (p.th && lang !== 'th' ? ' ' + sayButton(p.sayTh || p.th, 'th', tl('🔊 ฟังภาษาไทย')) : '')) + '</div></div>' +
        (i === n - 1 ? '<div class="theend" aria-hidden="true">' + tl('🎉 จบเรื่องแล้ว เก่งมาก! 🎉') + '</div>' : '') +
        '</figure>';
    });
    return h + '</div><div class="bnav">' +
      '<button class="bbtn bprev" aria-label="' + tl('หน้าก่อน') + '" disabled>◀</button>' +
      '<div class="bcount"><b>1</b> / ' + n + '</div>' +
      '<button class="bbtn bnext" aria-label="' + tl('หน้าถัดไป') + '">▶</button>' +
      '<button class="bbtn bfull" aria-label="' + tl('เต็มจอ') + '" title="' + tl('เต็มจอ') + '">⛶</button>' +
      '</div><div class="bbar"><i style="width:' + (100 / n) + '%"></i></div></div></section>';
  }
  // ค่อย ๆ โผล่ทีละภาพตอนเลื่อนลงมา
  function storyReveal() {
    var ps = document.querySelectorAll('.panel:not(.seen)');
    if (!ps.length) return;
    if (!('IntersectionObserver' in window)) { ps.forEach(function (p) { p.classList.add('seen'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    ps.forEach(function (p) { p.classList.add('hid'); io.observe(p); });
  }

  function slideSrc(id) { return 'https://docs.google.com/presentation/d/' + encodeURIComponent(id) + '/embed?start=false&loop=false&delayms=60000'; }
  // sandbox ไม่มี allow-popups และ allow-top-navigation: ลิงก์ Google Slides ในกรอบจะเปิดหน้ารวมไฟล์ของบัญชีในเครื่องไม่ได้
  function slidesHtml(s) {
    var decks = (s.slides || []).filter(function (d) { return /^[A-Za-z0-9_-]+$/.test(d.id); });
    if (!decks.length) return '<p class="sub">' + tl('วิชานี้ยังไม่มีสไลด์') + '</p>';
    var pick = decks.length > 1 ? '<div class="actions deckpick">' + decks.map(function (d, i) {
      return '<button class="btn' + (i ? ' alt' : '') + '" data-deck="' + i + '">🎞️ ' + esc(d.title) + '</button>';
    }).join('') + '</div>' : '<p class="sub">🎞️ ' + esc(decks[0].title) + '</p>';
    return pick + '<div class="slidewrap" id="slidewrap"><iframe id="slideframe" title="' + tl('สไลด์') + '" src="' + slideSrc(decks[0].id) + '" sandbox="allow-scripts allow-same-origin" allowfullscreen mozallowfullscreen webkitallowfullscreen loading="lazy"></iframe></div>' +
      '<div class="actions"><button class="btn" data-slidefull>' + tl('⛶ เต็มจอ') + '</button>' +
      '<a class="btn alt" id="slideopen" href="https://docs.google.com/presentation/d/' + encodeURIComponent(decks[0].id) + '/present" target="_blank" rel="noopener">' + tl('เปิดใน Google Slides ↗') + '</a></div>' +
      '<p class="sub slidehint">' + tl('ถ้าสไลด์ไม่ขึ้น ให้เข้าสู่ระบบ Google ด้วยบัญชีที่ดูไฟล์นี้ได้ หรือให้ผู้ปกครองเปิดสิทธิ์ดูไฟล์') + '</p>';
  }
  function bindSlides(s) {
    var decks = (s.slides || []).filter(function (d) { return /^[A-Za-z0-9_-]+$/.test(d.id); });
    var fr = app.querySelector('#slideframe'); if (!fr) return;
    app.querySelectorAll('[data-deck]').forEach(function (b) {
      b.onclick = function () {
        var d = decks[+b.getAttribute('data-deck')];
        fr.src = slideSrc(d.id);
        app.querySelector('#slideopen').href = 'https://docs.google.com/presentation/d/' + encodeURIComponent(d.id) + '/present';
        app.querySelectorAll('[data-deck]').forEach(function (x) { x.classList.toggle('alt', x !== b); });
      };
    });
    var full = app.querySelector('[data-slidefull]');
    if (full) full.onclick = function () {
      var w = app.querySelector('#slidewrap');
      var fn = w.requestFullscreen || w.webkitRequestFullscreen;
      if (fn) fn.call(w);
    };
  }

  function doneKey(ctx, s, c) { return 'done:' + (kid() || '') + ':' + ctx.g.id + ':' + ctx.p.id + ':' + s.id + '/' + c.id; }
  function answersOpen(ctx, s, c) { return isParent() || !!lsGet(doneKey(ctx, s, c), false); }

  /* ----- mindmap จาก JSON: กิ่งพับ/กางได้ ----- */
  function mmNode(n, depth) {
    var kids = n.children || [];
    var label = '<span class="mm-label">' + rich(n.label || n) + '</span>';
    if (!kids.length) return '<li class="mm-leaf">' + label + '</li>';
    return '<li><details' + (depth < 2 ? ' open' : '') + '><summary>' + label + '</summary><ul>' +
      kids.map(function (k) { return mmNode(typeof k === 'string' ? { label: k } : k, depth + 1); }).join('') + '</ul></details></li>';
  }
  var MM_COLORS = ['#E76F51', '#2A9D8F', '#4C6EF5', '#F4A261', '#9B5DE5', '#2F9E44', '#E64980', '#1098AD'];
  function mindmapHtml(m) {
    if (!m) return '<p class="sub">' + tl('บทนี้ยังไม่มี mindmap') + '</p>';
    var branches = (m.children || []).map(function (b, i) {
      b = typeof b === 'string' ? { label: b } : b;
      return '<div class="mm-branch" style="--c:' + (b.color || MM_COLORS[i % MM_COLORS.length]) + '"><details open><summary class="mm-head">' + rich(b.label) + '</summary>' +
        ((b.children || []).length ? '<ul class="mm-tree">' + b.children.map(function (k) { return mmNode(typeof k === 'string' ? { label: k } : k, 1); }).join('') + '</ul>' : '') +
        '</details></div>';
    }).join('');
    return '<div class="actions small"><button class="btn alt small" data-mm="open">' + tl('กางทั้งหมด') + '</button><button class="btn alt small" data-mm="close">' + tl('พับทั้งหมด') + '</button></div>' +
      '<div class="mindmap"><div class="mm-root">' + rich(m.label) + '</div><div class="mm-branches">' + branches + '</div></div>';
  }

  function answerListHtml(c, lang) {
    var KEYS = keysFor(lang);
    return (c.quiz || []).map(function (q, i) {
      var ch = isNum(q) ? '' : '<ol class="ans-choices">' + q.choices.map(function (x, k) {
        return '<li class="' + (k === q.answer ? 'ok' : '') + '"><span class="k">' + KEYS[k] + '</span> ' + rich(x) + (k === q.answer ? ' ✅' : '') + '</li>';
      }).join('') + '</ol>';
      return '<div class="rev"><div class="q">' + tl('ข้อ {0}.', i + 1) + ' ' + rich(q.q) + '</div>' + figHtml(q) + ch +
        '<div class="line">' + tl('คำตอบ:') + ' <span class="ok">' + answerText(q) + '</span></div>' +
        (q.explain ? '<div class="why">' + ic('💡') + rich(q.explain) + '</div>' : '') + '</div>';
    }).join('');
  }

  function chapterPage(ctx, sid, cid, tab) {
    var s = subjectOf(ctx, sid); if (!s) return notFound();
    var c = chapterOf(s, cid); if (!c) return notFound();
    tab = tab || 'explain';
    var g = ctx.g, p = ctx.p, sbase = '#/lessons/' + s.id, base = sbase + '/c/' + c.id, qhref = '#/s/' + s.id + '/' + c.id;
    setCrumbs(crumbsFor(ctx, null, [{ label: tl('ทบทวนบทเรียน'), href: '#/lessons' }, { label: s.name, href: sbase }, { label: c.title }]));
    var idx = s.chapters.indexOf(c), prev = s.chapters[idx - 1], next = s.chapters[idx + 1];
    var open = answersOpen(ctx, s, c);
    var tabs = '<div class="ctabs" role="tablist">' + TABS.filter(function (t) { return (!t.need || (s[t.need] && s[t.need].length)) && (!t.chap || gamesOf(c).length); }).map(function (t) {
      var lock = t.id === 'answers' && !open ? ' 🔒' : '';
      return '<a role="tab" class="ctab' + (t.id === tab ? ' on' : '') + '" href="' + base + '/' + t.id + '"' + (t.id === tab ? ' aria-selected="true" data-autofocus' : '') + '>' + tl(t.label) + lock + '</a>';
    }).join('') + '</div>';
    var body = '';
    if (tab === 'slides' && s.slides && s.slides.length) {
      body = slidesHtml(s);
    } else if (tab === 'explain') {
      var detail = (c.explain || []).map(function (t) { return topicHtml(t, s.color, s.lang); }).join('');
      body = c.story
        ? storyHtml(c.story, s, idx + 1) + (detail ? '<details class="more"><summary>' + tl('📚 อ่านแบบละเอียด (ทบทวนกับพ่อแม่)') + '</summary>' + detail + '</details>' : '')
        : (detail || '<p class="sub">' + tl('บทนี้ยังไม่มีคำอธิบาย') + '</p>');
      var ng = gamesOf(c).length;
      if (ng) body = '<p><a class="btn green jumpg" href="' + base + '/games">' + tl('🎮 เล่นเกมในบท ({0} ด่าน)', ng) + '</a></p>' + body;
    } else if (tab === 'games' && gamesOf(c).length) {
      body = gamesHtml(c, s);
    } else if (tab === 'mindmap') {
      body = mindmapHtml(c.mindmap);
    } else if (tab === 'summary') {
      body = c.summary && c.summary.length
        ? '<section class="topic summary" style="--c:' + (s.color || '#4C6EF5') + '"><h3>' + tl('สรุปสั้น ๆ ก่อนสอบ') + '</h3><ul>' + c.summary.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul></section>'
        : '<p class="sub">' + tl('บทนี้ยังไม่มีสรุป') + '</p>';
    } else if (tab === 'quiz') {
      var sc = getScore(g.id, p.id, s.id + '/' + c.id), n = (c.quiz || []).length;
      body = n ? '<div class="qintro"><div class="big">✏️</div><h2>' + tl('แบบฝึกหัด {0} ข้อ', n) + '</h2>' +
        '<p class="sub">' + tl('ตอบให้ครบทุกข้อ แล้วกด "ส่งคำตอบ" จะเห็นคะแนนและเฉลยทันที') + (c.quiz.some(isNum) ? ' ' + tl('(บางข้อให้พิมพ์ตัวเลขคำตอบ)') : '') + '</p>' +
        (sc ? '<p>' + tl('ครั้งล่าสุดได้') + ' <b>' + sc.last + '/' + sc.total + '</b> ' + tl('• ดีที่สุด {0}/', sc.best) + sc.total + '</p>' : '') +
        '<div class="actions" style="justify-content:center"><a class="btn green" href="' + qhref + '" data-autofocus>' + tl('เริ่มทำแบบฝึกหัด ▶') + '</a>' +
        (isVip() ? lastBtn(qhref + '/last', lastOf(g.id, p.id, s.id + '/' + c.id)) : '') + '</div></div>' : '<p class="sub">' + tl('บทนี้ยังไม่มีแบบฝึกหัด') + '</p>';
    } else if (tab === 'answers') {
      body = open ? '<h2>' + tl('เฉลยแบบฝึกหัด') + '</h2>' + answerListHtml(c, s.lang)
        : '<div class="qintro"><div class="big">🔒</div><h2>' + tl('เฉลยจะเปิดหลังส่งคำตอบ') + '</h2><p class="sub">' + tl('ลองทำแบบฝึกหัดบทนี้ให้เสร็จก่อนนะ แล้วเฉลยจะเปิดให้ดู') + '</p>' +
          '<a class="btn green" href="' + qhref + '">' + tl('ไปทำแบบฝึกหัด ▶') + '</a></div>';
    } else return notFound();
    var links = (c.links || []).map(function (l) { return '<a class="btn" href="' + esc(l.href) + '">' + esc(l.label) + '</a>'; }).join('');
    var chNav = '<div class="actions">' +
      (prev ? '<a class="btn alt" href="' + sbase + '/c/' + prev.id + '">◀ ' + esc(prev.title) + '</a>' : '') +
      '<a class="btn alt" href="' + sbase + '">' + tl('📚 รายชื่อบท') + '</a>' +
      (next ? '<a class="btn alt" href="' + sbase + '/c/' + next.id + '">' + esc(next.title) + ' ▶</a>' : '') + '</div>';
    render('<h1>' + (c.icon || s.icon) + ' ' + esc(c.title) + '</h1><p class="sub">' + esc(s.name) + (c.topics ? ' • ' + esc(c.topics) : c.scope ? ' • ' + rich(c.scope) : '') + '</p>' +
      tabs + (links ? '<div class="actions">' + links + '</div>' : '') + '<div class="tabbody">' + body + '</div>' + chNav);
    app.querySelectorAll('[data-mm]').forEach(function (b) {
      b.onclick = function () {
        var o = b.getAttribute('data-mm') === 'open';
        app.querySelectorAll('.mindmap details').forEach(function (d) { d.open = o; });
      };
    });
    if (tab === 'slides' && s.slides && s.slides.length) bindSlides(s);
  }

  /* ---------- quiz ---------- */
  // src = { ctx, s, title, questions, size, scoreId, logSubject, kind, crumbs, back, backLabel, again, doneKey }
  /* จำแบบฝึกหัดที่ทำค้าง/ผลที่เพิ่งส่ง ไว้ในเครื่อง (แยกตามคน) กดรีเฟรชแล้วกลับมาที่เดิม
     ไป๊ (20 ธ.ค.): ลูกเผลอกดรีเฟรชตอนดูผล แล้วไม่รู้ว่าผิดข้อไหน
     ล้างเมื่อออกจากหน้าแบบฝึกหัด, กดทำใหม่, หรือเปลี่ยนคน */
  function quizSig(qs) {
    var t = qs.length + '|' + qs.map(function (q) { return q.q + '#' + (q.choices || []).length; }).join('|'), h = 0;
    for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    return qs.length + ':' + h;
  }
  function nowKey() { return 'quizNow:' + (kid() || ''); }
  function saveNow() {
    if (!quiz) return;
    lsSet(nowKey(), { hash: location.hash, sig: quizSig(quiz.src.questions), cur: quiz.cur, retry: quiz.retry, done: !!quiz.done, right: quiz.right || 0, at: Date.now(),
      items: quiz.items.map(function (x) { return { qi: x.qi, order: x.order, pick: x.pick }; }) });
  }
  function clearNow() { try { localStorage.removeItem(nowKey()); } catch (e) {} }
  function validItems(items, qs) {
    return Array.isArray(items) && items.length > 0 && items.every(function (x) {
      var q = x && qs[x.qi];
      return q && Array.isArray(x.order) && (isNum(q) || x.order.length === q.choices.length);
    });
  }
  function resumeQuiz(src) {
    var st = lsGet(nowKey(), null);
    if (!st || st.hash !== location.hash || !(Date.now() - st.at < 864e5) || st.sig !== quizSig(src.questions) || !validItems(st.items, src.questions)) return false;
    quiz = { src: src, cur: Math.max(0, Math.min(st.cur || 0, st.items.length - 1)), retry: !!st.retry, items: st.items, done: !!st.done, right: st.right || 0 };
    if (quiz.done) drawResult(quiz.right);
    else if (quiz.items.some(hasPick)) askResume(); // รีเฟรชระหว่างทำ: ถามก่อนว่าจะทำต่อหรือเริ่มใหม่ (ไป๊ 20 ธ.ค.)
    else drawQuestion();
    return true;
  }
  function askResume() {
    var src = quiz.src, n = quiz.items.length, done = quiz.items.filter(hasPick).length;
    setCrumbs(crumbsFor(src.ctx, src.s, src.crumbs));
    render('<div class="qintro resume"><div class="big">' + (pmode() ? '' : '✏️') + '</div><h2>' + (pmode() ? tHtml(src.title, src.topics) : esc(src.title)) + '</h2>' +
      '<p class="sub">' + tl('ทำค้างไว้ ตอบแล้ว {0} จาก {1} ข้อ คำตอบที่ตอบไว้ยังอยู่ครบ', done, n) + '</p>' +
      '<div class="actions" style="justify-content:center"><button class="btn green" data-resume data-autofocus>' + tl('ทำต่อจากข้อ {0}', quiz.cur + 1) + '</button>' +
      '<button class="btn alt" data-restart>' + tl('เริ่มใหม่') + '</button></div></div>');
    app.querySelector('[data-resume]').onclick = function () { drawQuestion(); };
    app.querySelector('[data-restart]').onclick = function () {
      var retry = quiz.retry, idx = quiz.items.map(function (x) { return x.qi; });
      clearNow();
      if (retry) startQuiz(src, idx); else startQuiz(src, null, true);
    };
  }

  /* ผลรอบทำครบครั้งล่าสุด (ไม่นับรอบทำข้อที่ผิดซ้ำ) แยกตามคน/แบบฝึกหัด เปิดดูได้ที่ .../quiz/last หรือ .../exam/last
     ไป๊ (20 ธ.ค.): "เอาแค่รอบแรก" */
  function lastKey(gid, pid, scoreId) { return 'quizLast:' + (kid() || '') + ':' + gid + ':' + pid + ':' + scoreId; }
  function lastOf(gid, pid, scoreId) { return lsGet(lastKey(gid, pid, scoreId), null); }
  function lastBtn(href, L) { return L ? '<a class="btn" href="' + href + '">' + tl('📋 ดูผลครั้งล่าสุด ({0}/{1})', L.right, L.items.length) + '</a>' : ''; }
  function showLast(src) {
    if (resumeQuiz(src)) return; // กำลังทำข้อที่ผิดซ้ำจากหน้านี้แล้วรีเฟรช
    var L = lastOf(src.ctx.g.id, src.ctx.p.id, src.scoreId);
    if (!L || L.sig !== quizSig(src.questions) || !validItems(L.items, src.questions)) {
      setCrumbs(crumbsFor(src.ctx, src.s, src.crumbs));
      return render('<div class="qintro"><div class="big">' + (pmode() ? '' : '📋') + '</div><h2>' + tl('ยังไม่มีผลครั้งล่าสุด') + '</h2><p class="sub">' + tl('ทำแบบฝึกหัดให้ครบก่อน แล้วจะกลับมาดูข้อที่ผิดได้ที่นี่') + '</p>' +
        '<a class="btn green" href="' + src.again + '" data-autofocus>' + tl('เริ่มทำแบบฝึกหัด') + (pmode() ? '' : ' ▶') + '</a></div>');
    }
    quiz = { src: src, cur: 0, retry: false, items: L.items, done: true, right: L.right, viewAt: L.at };
    drawResult(L.right);
  }

  /* ---------- คะแนนจากชีต (แยกตามปีการศึกษา + เทอม) ----------
     แถวใหม่มี gid/pid/sid/cid ตรงกับ JSON แถวเก่า (ก่อนปรับเว็บ) ใช้ชื่อ "วิชา › บท" (ตัด 60 ตัว) + ชื่อเดิมใน was */
  var scoreCache = {};
  function sheetRows(ctx) {
    var key = ctx.y + '/' + ctx.p.id.charAt(1), c = scoreCache[key];
    if (c && Date.now() - c.at < 60000) return Promise.resolve(c.rows);
    return api('scores', { year: ctx.y, term: ctx.p.id.charAt(1) }).then(function (rows) {
      rows = Array.isArray(rows) ? rows : [];
      scoreCache[key] = { rows: rows, at: Date.now() };
      return rows;
    }).catch(function () { return c ? c.rows : []; }); // ออฟไลน์: ใช้ผลในเครื่องอย่างเดียว
  }
  function cutLike(v) { return String(v).trim().slice(0, 60); } // ชีตเก็บชื่อวิชา › บท ไว้ 60 ตัวอักษร
  // ชื่อที่แถวเก่าในชีตอาจใช้: ชื่อปัจจุบัน + ชื่อเดิมใน was
  function oldNames(s, c) {
    return [c.title].concat(c.was ? [].concat(c.was) : []).map(function (t) { return cutLike(s.name + ' › ' + t); });
  }
  function rowTime(r) { return typeof r.t === 'number' ? r.t : Date.parse(r.t) || 0; }
  // b = { s, cid, kind, names }
  function rowIs(r, ctx, b) {
    if (!r || r.gid !== ctx.g.id || r.pid !== ctx.p.id || r.kind !== b.kind) return false;
    if (r.sid) return r.sid === b.s.id && String(r.cid || '') === b.cid;
    return b.names.indexOf(cutLike(r.subject)) >= 0;
  }

  /* ---------- ทบทวนข้อที่เคยทำผิด (VIP) ----------
     แต่ละวิชารวมเฉพาะข้อที่คนนั้นทำผิดใน "รอบทำครบทั้งชุด" ครั้งล่าสุดของแต่ละบท
     ฝึกชุดนี้กี่รอบก็ไม่ลบข้อออก (บันทึกเป็น "ทบทวนจุดอ่อน" ไม่นับในกระดานคะแนน) */
  var WEAK_NOTE = K('ชุดนี้รวมข้อที่เคยตอบผิดตอนทำแบบฝึกหัดแต่ละบทครบทั้งชุด (ใช้รอบล่าสุดของแต่ละบท) ข้อจะอยู่ในชุดนี้ไปจนกว่าจะทำบทนั้นครบทั้งชุดใหม่ ทำชุดนี้กี่รอบก็ไม่ลบข้อออก ฝึกได้เรื่อย ๆ จนจำได้');
  function weakPool(ctx, s) {
    return sheetRows(ctx).then(function (rows) {
      var who = String(kid()).toLowerCase();
      return (s.chapters || []).filter(function (c) { return c.quiz && c.quiz.length; }).map(function (c) {
        var qs = c.quiz, best = null, b = { s: s, cid: c.id, kind: 'แบบฝึกหัด', names: oldNames(s, c) };
        var L = lastOf(ctx.g.id, ctx.p.id, s.id + '/' + c.id);
        if (L && L.sig === quizSig(qs) && validItems(L.items, qs))
          best = { at: L.at || 0, qi: L.items.filter(function (x) { return !isRight(qs[x.qi], x.pick); }).map(function (x) { return x.qi; }) };
        rows.forEach(function (r) {
          if (String(r.kid).toLowerCase() !== who || r.wrong == null || !rowIs(r, ctx, b)) return;
          var t = rowTime(r);
          if (best && best.at >= t) return;
          if (needRedo(s.id + '/' + c.id, t)) return; // แถวก่อนแก้โจทย์ เลขข้อที่ผิดไม่ตรงกับโจทย์ใหม่
          var raw = String(r.wrong).replace(/^'/, '').trim();
          if (raw && !/^\d+(\s*,\s*\d+)*\s*,?$/.test(raw)) return; // ชีตแปลงเป็นวันที่ไปแล้ว อ่านเลขข้อไม่ได้
          var w = raw ? raw.split(',').map(function (x) { return x.trim(); }).filter(Boolean) : [];
          if (raw.length >= 99) w.pop(); // ชีตตัดไว้ 100 ตัวอักษร ตัวท้ายอาจขาด
          best = { at: t, qi: w.map(function (x) { return parseInt(x, 10) - 1; }).filter(function (i) { return i >= 0 && i < qs.length; }) };
        });
        return best ? { c: c, qi: best.qi, at: best.at } : null;
      }).filter(Boolean);
    });
  }
  function weakSource(ctx, s, pool) {
    var qs = [], tags = [];
    pool.forEach(function (b) { b.qi.forEach(function (i) { qs.push(b.c.quiz[i]); tags.push(b.c.title); }); });
    return { ctx: ctx, s: s, title: s.name + ' • ' + tl('ทบทวนข้อที่เคยทำผิด'), questions: qs, tags: tags, scoreId: s.id + '/weak', logSubject: s.name + ' › ทบทวนจุดอ่อน',
      sid: s.id, cid: 'weak', kind: 'ทบทวนจุดอ่อน', noKeep: true, note: tl(WEAK_NOTE), crumbs: [{ label: tl('ทบทวนข้อที่เคยทำผิด'), href: '#/weak' }, { label: s.name }],
      make: function () { return weakSource(ctx, s, pool); }, back: '#/weak', backLabel: tl('กลับหน้าทบทวนข้อที่เคยทำผิด'), again: '#/weak/' + s.id };
  }

  function startQuiz(src, onlyIdx, fresh) {
    if (!onlyIdx && !fresh && resumeQuiz(src)) return;
    var qs = src.questions;
    var idx = onlyIdx || shuffle(qs.map(function (_, i) { return i; }));
    if (!onlyIdx && src.size && src.size < idx.length) idx = idx.slice(0, src.size);
    quiz = {
      src: src, cur: 0, retry: !!onlyIdx,
      items: idx.map(function (i) {
        var q = qs[i];
        return { qi: i, order: isNum(q) ? [] : shuffle(q.choices.map(function (_, k) { return k; })), pick: null };
      })
    };
    drawQuestion();
  }
  function hasPick(x) { return x.pick !== null && x.pick !== ''; }

  function tHtml(title, topics) {
    var p = tParts(title, topics);
    return '<span class="tt">' + esc(p.t) + '</span>' + p.d.map(function (x) { return '<small class="tp">' + esc(x) + '</small>'; }).join('');
  }
  function drawQuestion() {
    var src = quiz.src, s = src.s;
    setCrumbs(crumbsFor(src.ctx, s, src.crumbs));
    var it = quiz.items[quiz.cur], q = src.questions[it.qi], n = quiz.items.length, par = isParent();
    var answered = quiz.items.filter(hasPick).length;
    var dots = quiz.items.map(function (x, i) {
      return '<button class="dot' + (hasPick(x) ? ' answered' : '') + (i === quiz.cur ? ' current' : '') + '" data-go="' + i + '" aria-label="' + tl('ข้อ {0}', i + 1) + '">' + (i + 1) + '</button>';
    }).join('');
    var body, spoken;
    if (isNum(q)) {
      body = '<div class="numans"><input id="numin" class="numin" type="text" inputmode="' + (String([].concat(q.answer)[0]).indexOf('/') >= 0 ? 'text' : 'decimal') + '" autocomplete="off" placeholder="' + tl('พิมพ์คำตอบ') + '" value="' + esc(it.pick == null ? '' : it.pick) + '">' +
        (q.unit ? '<span class="unit">' + esc(q.unit) + '</span>' : '') + '</div>';
      spoken = plain(q.q);
    } else {
      var longest = Math.max.apply(null, q.choices.map(function (c) { return String(c).length; }));
      body = '<div class="choices' + (longest < 18 ? ' two' : '') + '">' + it.order.map(function (k, j) {
        return '<button class="choice' + (it.pick === k ? ' sel' : '') + (par && k === q.answer ? ' right' : '') + '" data-pick="' + k + '"><span class="k">' + keysFor(s.lang)[j] + '</span><span>' + rich(q.choices[k]) + '</span></button>';
      }).join('') + '</div>';
      spoken = [plain(q.q)].concat(it.order.map(function (k, j) { return (s.lang === 'en' ? '' : 'ข้อ ') + keysFor(s.lang)[j] + ', ' + plain(q.choices[k]); }));
    }
    var peek = par ? '<div class="peek">' + ic('🔑') + tl('เฉลย:') + ' <b>' + answerText(q) + '</b>' + (q.explain ? '<div>' + rich(q.explain) + '</div>' : '') + '</div>' : '';
    var last = quiz.cur === n - 1;
    render('<div class="qhead"><h1>' + ic('✏️') + (pmode() ? tHtml(src.title, src.topics) : esc(src.title)) + (quiz.retry ? ' ' + tl('(ทำข้อที่ผิดอีกครั้ง)') : '') + '</h1><span id="qcount">' + tl('ตอบแล้ว {0}/{1}', answered, n) + '</span></div>' +
      '<div class="dots">' + dots + '</div>' +
      '<div class="qcard"><div class="qhead"><b>' + tl('ข้อ {0}', quiz.cur + 1) + (src.tags ? ' <span class="sub">• ' + esc(src.tags[it.qi]) + '</span>' : '') + '</b><button class="speak" data-speak title="' + tl('ฟังคำถาม') + '">' + ic('🔊') + tl('ฟังคำถาม') + '</button></div>' +
      (q.passage ? '<div class="passage">' + (s.lang === 'en' ? '<div class="passhead">' + sayButton(q.passage, s.lang, ic('🔊') + tl('ฟังเรื่อง')) + '</div>' : '') + rich(q.passage) + '</div>' : '') +
      figHtml(q) + '<div class="qtext">' + rich(q.q) + '</div>' + body + peek + '</div>' +
      '<div class="qnav"><button class="btn alt" data-prev ' + (quiz.cur === 0 ? 'disabled' : '') + '>' + tl('◀ ข้อก่อน') + '</button>' +
      (last ? '<button class="btn green" data-submit>' + ic('✅') + tl('ส่งคำตอบ') + '</button>' : '<button class="btn" data-next>' + tl('ข้อต่อไป ▶') + '</button>') + '</div>');
    app.querySelector('[data-speak]').onclick = function () { speak(spoken, s.lang === 'en' ? 'en-US' : 'th-TH'); };
    var inp = app.querySelector('#numin');
    if (inp) {
      inp.oninput = function () {
        it.pick = inp.value.trim() === '' ? null : inp.value.trim();
        var d = app.querySelectorAll('.dot')[quiz.cur]; if (d) d.classList.toggle('answered', hasPick(it));
        var cnt = document.getElementById('qcount'); if (cnt) cnt.textContent = tl('ตอบแล้ว {0}/{1}', quiz.items.filter(hasPick).length, n);
        saveNow();
      };
      inp.onkeydown = function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        var b = app.querySelector('[data-next]') || app.querySelector('[data-submit]'); if (b) b.click();
      };
      if (!matchMedia('(pointer:coarse)').matches) { try { inp.focus(); } catch (e) {} }
    } else {
      var sel = app.querySelector('.choice.sel');
      if (sel && matchMedia('(min-width:1600px)').matches) sel.focus();
    }
    saveNow();
  }

  function submitQuiz() {
    var missing = quiz.items.filter(function (x) { return !hasPick(x); }).length;
    if (missing && !confirm(tl('ยังไม่ได้ตอบ {0} ข้อ จะส่งเลยไหม?', missing))) return;
    var src = quiz.src, ctx = src.ctx, qs = src.questions, right = 0;
    quiz.items.forEach(function (x) { if (isRight(qs[x.qi], x.pick)) right++; });
    if (!isParent() && !src.noKeep) {
      if (!quiz.retry) saveScore(ctx.g.id, ctx.p.id, src.scoreId, right, quiz.items.length);
      if (src.doneKey) lsSet(src.doneKey, true);
    }
    var wrong = quiz.items.filter(function (x) { return !isRight(qs[x.qi], x.pick); })
      .map(function (x) { return x.qi + 1; }).sort(function (a, b) { return a - b; });
    logResult({ time: new Date().toISOString(), kid: kid() || '', grade: ctx.g.name, period: ctx.p.name, subject: cutLike(src.logSubject),
      gid: ctx.g.id, pid: ctx.p.id, sid: src.sid || src.s.id, cid: src.cid || '',
      kind: quiz.retry ? 'ทำข้อที่ผิดซ้ำ' : (src.kind || 'แบบฝึกหัด'), score: right, total: quiz.items.length,
      wrong: wrong.join(', '), wrongText: wrong.map(function (n) { return n + ') ' + plain(qs[n - 1].q).slice(0, 50); }).join(' | ') });
    quiz.done = true; quiz.right = right; saveNow();
    if (!quiz.retry && !isParent() && !src.noKeep) lsSet(lastKey(ctx.g.id, ctx.p.id, src.scoreId), { sig: quizSig(qs), right: right, at: Date.now(),
      items: quiz.items.map(function (x) { return { qi: x.qi, order: x.order, pick: x.pick }; }) });
    drawResult(right);
  }

  function drawResult(right) {
    var src = quiz.src, ctx = src.ctx, g = ctx.g, p = ctx.p, n = quiz.items.length, qs = src.questions;
    setCrumbs(crumbsFor(ctx, src.s, src.crumbs));
    var pct = n ? right / n : 0;
    var stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : pct > 0 ? 1 : 0;
    var msg = pmode() ? (pct === 1 ? tl('ถูกทุกข้อ') : tl('ผิด {0} ข้อ ดูเฉลยด้านล่าง', n - right)) : pct === 1 ? tl('เก่งมาก ถูกทุกข้อเลย!') : pct >= 0.8 ? tl('เก่งมาก เกือบเต็มแล้ว!') : pct >= 0.5 ? tl('ดีแล้ว ลองดูข้อที่ผิดอีกนิดนะ') : tl('ไม่เป็นไร อ่านสรุปแล้วลองใหม่นะ');
    var wrongIdx = [];
    var rev = quiz.items.map(function (x, i) {
      var q = qs[x.qi], ok = isRight(q, x.pick);
      if (!ok) wrongIdx.push(x.qi);
      return '<div class="rev' + (ok ? '' : ' wrong') + '" data-kind="' + (ok ? 'ok' : 'bad') + '">' +
        '<div class="q">' + (pmode() ? '<span class="mark ' + (ok ? 'ok' : 'bad') + '">' + (ok ? tl('ถูก') : tl('ผิด')) + '</span>' : (ok ? '✅' : '❌')) + ' ' + tl('ข้อ {0}.', i + 1) + ' ' + rich(q.q) + '</div>' + figHtml(q) +
        '<div class="line">' + (pmode() ? tl('คำตอบที่เลือก') : tl('หนูตอบ')) + ': <span class="' + (ok ? 'ok' : 'bad') + '">' + pickText(q, x.pick) + '</span></div>' +
        (ok ? '' : '<div class="line">' + tl('คำตอบที่ถูก:') + ' <span class="ok">' + answerText(q) + '</span></div>') +
        (q.explain ? '<div class="why">' + ic('💡') + rich(q.explain) + '</div>' : '') + '</div>';
    }).join('');
    var when = quiz.viewAt ? new Date(quiz.viewAt).toLocaleString(LANG.get() === 'en' ? 'en-GB' : 'th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    render(((when ? '<p class="sub">' + ic('📋') + tl('ผลรอบทำครบครั้งล่าสุด •') + ' ' + esc(when) + '</p><div class="notice">' + tl('นี่คือผลตอนทำครบทั้งชุดครั้งล่าสุด ข้อที่ผิดคือจุดที่ควรทวน กด "ทำเฉพาะข้อที่ผิด" ฝึกได้กี่รอบก็ได้ ผลนี้จะไม่เปลี่ยน จนกว่าจะทำใหม่ครบทั้งชุด') + '</div>' : '') +
      (src.note && !when ? '<div class="notice">' + esc(src.note) + '</div>' : '')) +
      '<div class="score"><div>' + esc(pmode() ? tParts(src.title).t : src.title) + ' • ' + esc(nm(g)) + ' ' + esc(nm(p)) + '</div>' +
      '<div class="num">' + right + ' / ' + n + '</div>' + (pmode() ? '<div class="pct">' + Math.round(pct * 100) + '%</div>' : '<div class="stars">' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '</div>') + '<div>' + msg + '</div></div>' +
      '<div class="actions">' + (wrongIdx.length ? '<button class="btn" data-retry data-autofocus>' + ic('🔁') + tl('ทำเฉพาะข้อที่ผิด ({0})', wrongIdx.length) + '</button>' : '') +
      '<button class="btn green" data-again>' + ic('✏️') + tl('ทำใหม่ทั้งหมด') + '</button><a class="btn alt" href="' + src.back + '">' + esc(src.backLabel || tl('📖 กลับไปอ่านสรุป')) + '</a></div>' +
      '<div class="tabs"><button class="btn alt" data-filter="all">' + tl('ดูทุกข้อ') + '</button><button class="btn alt" data-filter="bad">' + tl('ดูเฉพาะข้อผิด') + '</button></div>' +
      '<h2>' + tl('ตรวจคำตอบ') + '</h2><div id="revs">' + rev + '</div>');
    var r = app.querySelector('[data-retry]');
    if (r) r.onclick = function () { startQuiz(src, wrongIdx); };
    app.querySelector('[data-again]').onclick = function () {
      clearNow();
      if (location.hash !== src.again) location.hash = src.again; else startQuiz(src, null, true);
    };
    app.querySelectorAll('[data-filter]').forEach(function (b) {
      b.onclick = function () {
        var f = b.getAttribute('data-filter');
        app.querySelectorAll('.rev').forEach(function (e) { e.style.display = f === 'all' || e.getAttribute('data-kind') === f ? '' : 'none'; });
      };
    });
    if (quiz.viewAt && wrongIdx.length) app.querySelector('[data-filter="bad"]').click();
    if (!quiz.viewAt && kid() && !isParent() && src.kind !== 'ทบทวนจุดอ่อน') { var h0 = location.hash; sheetRows(ctx).then(function (rows) { if (location.hash === h0) prCelebrate(prTable(ctx, rows), kid(), ctx); }, function () {}); }
  }

  function chapterSource(ctx, s, c) {
    var base = '#/s/' + s.id + '/' + c.id;
    return { ctx: ctx, s: s, title: (c.level2 ? tl('สอบรวม:') + ' ' : '') + c.title, topics: c.topics || '', questions: c.quiz, scoreId: s.id + '/' + c.id, logSubject: s.name + ' › ' + c.title,
      sid: s.id, cid: c.id, crumbs: [{ label: tParts(c.title).t }], back: '#/s/' + s.id, backLabel: tl('กลับรายการแบบฝึกหัด'),
      make: function () { return chapterSource(ctx, s, c); }, again: base, doneKey: doneKey(ctx, s, c) };
  }
  function examSource(ctx, s) {
    var pool = [];
    examChapters(s).forEach(function (c) { (c.quiz || []).forEach(function (q) { pool.push(q); }); });
    var title = (s.exam && s.exam.title) || 'ข้อสอบรวม';
    return { ctx: ctx, s: s, title: tl('สอบรวม:') + ' ' + (s.exam && s.exam.title || tl('ข้อสอบรวม')), questions: pool, size: s.exam && s.exam.size, scoreId: s.id + '/exam',
      logSubject: s.name + ' › ' + title, sid: s.id, cid: 'exam', kind: 'สอบรวม', crumbs: [{ label: tl('สอบรวม') }], back: '#/s/' + s.id, backLabel: tl('กลับรายการแบบฝึกหัด'), again: '#/s/' + s.id + '/exam',
      make: function () { return examSource(ctx, s); } };
  }

  app.addEventListener('click', function (e) {
    if (!quiz) return;
    var t = e.target.closest('[data-pick],[data-go],[data-prev],[data-next],[data-submit]');
    if (!t || !app.querySelector('.qcard') && !t.hasAttribute('data-go')) return;
    if (t.hasAttribute('data-pick')) {
      quiz.items[quiz.cur].pick = +t.getAttribute('data-pick');
      drawQuestion();
    } else if (t.hasAttribute('data-go')) { quiz.cur = +t.getAttribute('data-go'); drawQuestion(); }
    else if (t.hasAttribute('data-prev')) { if (quiz.cur > 0) { quiz.cur--; drawQuestion(); } }
    else if (t.hasAttribute('data-next')) { quiz.cur++; drawQuestion(); }
    else if (t.hasAttribute('data-submit')) submitQuiz();
  });

  /* keyboard: 1-5 to answer, arrows for TV remotes */
  document.addEventListener('keydown', function (e) {
    var tg = e.target && e.target.tagName;
    if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || !document.getElementById('ov').hidden) return;
    if (quiz && app.querySelector('.qcard')) {
      var n = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 }[e.key];
      if (n !== undefined) {
        var btns = app.querySelectorAll('.choice');
        if (btns[n]) { btns[n].click(); e.preventDefault(); return; }
      }
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) < 0) return;
    var focusables = Array.prototype.slice.call(document.querySelectorAll('a[href],button:not([disabled]),summary,input')).filter(function (el) { return el.offsetParent !== null; });
    var cur = document.activeElement;
    if (!cur || focusables.indexOf(cur) < 0) { if (focusables[0]) { focusables[0].focus(); e.preventDefault(); } return; }
    var a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = null, bd = 1e9;
    focusables.forEach(function (el) {
      if (el === cur) return;
      var b = el.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2, dx = bx - ax, dy = by - ay;
      var ok = e.key === 'ArrowRight' ? dx > 5 : e.key === 'ArrowLeft' ? dx < -5 : e.key === 'ArrowDown' ? dy > 5 : dy < -5;
      if (!ok) return;
      var d = (e.key === 'ArrowLeft' || e.key === 'ArrowRight') ? Math.abs(dx) + Math.abs(dy) * 3 : Math.abs(dy) + Math.abs(dx) * 3;
      if (d < bd) { bd = d; best = el; }
    });
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); e.preventDefault(); }
  });

  function prRank(list, val) { list.forEach(function (k, i) { k.rank = i && val(k) === val(list[i - 1]) ? list[i - 1].rank : i + 1; }); }
  // แถวของกระดาน: รวมคนอันดับเดียวกันเป็นแถวเดียว rkFn = เหรียญ/เลขอันดับ, name = ชื่อที่โชว์, cells = ช่องคะแนนของกลุ่ม
  /* เกณฑ์ผ่าน 70% (ไป๊ 21 ธ.ค.): บอร์ดรายบททั้งสองลิงก์มีแสตมป์ ผ่าน (เขียว) / ยังไม่ผ่าน (เทา ไม่ใช้สีแดง ไม่ให้เด็กน้อยใจ)
     หน้าฝึกสอบนับรางวัล (Roblox ถ้วย) จากบทที่ผ่านเท่านั้น ใช้ score*10 >= total*7 กันทศนิยมคลาด ต้องตรงกับ Code.gs */
  function passed(e) { return !!e && e.total > 0 && e.score * 10 >= e.total * 7; }
  /* บอร์ด = บทที่มีแบบฝึกหัด + ข้อสอบรวม Lv1 + บท level2 (Lv2) ต่อท้าย ทุกชุดนับเกณฑ์ผ่าน 70% และฉลองผ่านครบ */
  function prBoards(s) {
    var chs = (s.chapters || []).filter(function (c) { return c.quiz && c.quiz.length; });
    function board(c) {
      return { id: s.id + '/' + c.id, s: s, c: c, cid: c.id, lv2: !!c.level2, title: (c.level2 ? tl('สอบรวม:') + ' ' : '') + c.title, topics: c.topics || '',
        names: oldNames(s, c), kind: 'แบบฝึกหัด', total: c.quiz.length, href: '#/s/' + s.id + '/' + c.id };
    }
    var out = chs.filter(function (c) { return !c.level2; }).map(board), lv2 = chs.filter(function (c) { return c.level2; }).map(board);
    var pool = examQCount(s);
    if (pool) {
      var t = (s.exam && s.exam.title) || 'ข้อสอบรวม';
      out.push({ id: s.id + '/exam', s: s, cid: 'exam', exam: true, title: tl('สอบรวม:') + ' ' + (s.exam && s.exam.title || tl('ข้อสอบรวม')), names: oldNames(s, { title: t, was: s.exam && s.exam.was }), kind: 'สอบรวม',
        total: Math.min((s.exam && s.exam.size) || pool, pool), href: '#/s/' + s.id + '/exam' });
    }
    return out.concat(lv2);
  }
  function prSubjects(ctx) { return orderedSubjects(ctx).filter(function (s) { return prBoards(s).length; }); }
  // ตารางคะแนนดีที่สุดของทุกคนในทุกบอร์ด (o.subs = เฉพาะบางวิชา)
  function prTable(ctx, rows, o) {
    o = o || {};
    var subs = o.subs || prSubjects(ctx), boards = [];
    subs.forEach(function (s) { prBoards(s).forEach(function (b) { if (!(b.total > 0)) return; b.kids = {}; boards.push(b); }); });
    function add(b, name, score, total, t) {
      if (!(total > 0)) return;
      var key = String(name).trim().toLowerCase(), pct = Math.min(1, score / total), cur = b.kids[key];
      if (!cur || pct > cur.pct || (pct === cur.pct && t < cur.t)) b.kids[key] = { kid: cur ? cur.kid : String(name).trim(), score: score, total: total, pct: pct, t: t, last: Math.max(t, cur ? cur.last : 0) };
      else if (t > cur.last) cur.last = t; // เวลาที่ทำครั้งล่าสุด (ใช้กับป้าย "อัปเดตแบบฝึกหัด")
    }
    (rows || []).forEach(function (r) {
      if (!r || !r.kid) return;
      for (var i = 0; i < boards.length; i++) if (rowIs(r, ctx, boards[i])) { add(boards[i], r.kid, Number(r.score) || 0, Number(r.total) || 0, rowTime(r)); break; }
    });
    var me = isParent() ? '' : kid();
    if (me) boards.forEach(function (b) { var sc = getScore(ctx.g.id, ctx.p.id, b.id); if (sc && sc.best != null) add(b, me, sc.best, sc.total || b.total, sc.at || Date.now()); });
    boards.forEach(function (b) {
      b.list = Object.keys(b.kids).map(function (k) { return b.kids[k]; }).sort(function (a, c) { return c.pct - a.pct || a.t - c.t; });
      prRank(b.list, function (k) { return k.pct; });
    });
    var all = 0, people = {};
    boards.forEach(function (b) {
      all += b.total;
      Object.keys(b.kids).forEach(function (k) {
        var e = b.kids[k], p = people[k] || (people[k] = { kid: e.kid, got: 0, t: 0, n: 0, pass: 0 });
        p.got += Math.min(e.score / e.total, 1) * b.total; p.n++; if (passed(e)) p.pass++; if (e.t > p.t) p.t = e.t;
      });
    });
    var overall = Object.keys(people).map(function (k) { var p = people[k]; p.pct = all ? p.got / all : 0; return p; })
      .sort(function (a, c) { return c.pct - a.pct || a.t - c.t; });
    prRank(overall, function (p) { return p.pct; }); // % ต้องเท่ากันเป๊ะ ไม่ปัด
    var champ = {}; // ถ้วยแชมป์: ผ่าน (70%+) ครบทุกชุด
    Object.keys(people).forEach(function (k) { if (boards.length && people[k].pass === boards.length) champ[k] = true; });
    return { subs: subs, boards: boards, overall: overall, all: all, champ: champ, mine: me ? people[String(me).toLowerCase()] : null };
  }
  function pct(v) { return Math.round(v * 1000) / 10 + '%'; }
  // ชื่อวิชาเต็มตาม JSON เสมอ (วิชาไทยกับ EP เป็นคนละวิชา ห้ามย่อหรือรวม)
  /* ชื่อบทหน้าฝึกสอบ: ส่วนในวงเล็บ / Units x–y / หัวข้อย่อย (คั่นด้วย •) ขึ้นบรรทัดใหม่ทีละบรรทัด ตัวเล็ก (ไป๊ 20 ธ.ค.)
     แสดงผลอย่างเดียว ไม่เปลี่ยน c.title เพราะชีตคะแนนใช้ชื่อเต็มเป็นคีย์ */
  function tParts(title, topics) {
    var t = String(title || '').trim(), d = [], m = t.match(/^(.*\S)\s*\(([^()]+)\)$/);
    if (m && /^Lv\d$/i.test(m[2].trim())) m = null; // "(Lv1)" / "(Lv2)" อยู่ในชื่อหลัก ไม่แยกเป็นบรรทัดเล็ก
    if (m) { t = m[1]; d.push(m[2].trim()); }
    else if ((m = t.match(/^(.*\S)\s+(Units?\s+\d+\s*[–-]\s*\d+)$/))) { t = m[1]; d.push(m[2]); }
    if (topics) d = d.concat(String(topics).split(/\s*•\s*/).filter(Boolean));
    return { t: t, d: d };
  }

  // หน้าแรก: เลือกชื่อ + อันดับรวม

  /* ---------- ฉลอง ----------
     ผ่าน (70%+) ครบทุกชุดของช่วงสอบ = พลุ + ถ้วยแชมป์ · ได้ 100% ชุดใหม่ = ปาร์ตี้ป๊อปเปอร์ + ดาว
     จำว่าฉลองอะไรไปแล้ว แยกตามคน ปี ชั้น และช่วงสอบ */
  var celebrating = false;
  function prCelebrate(T, me, ctx) {
    if (!me || !T || !T.mine || isParent() || celebrating || document.querySelector('.cel-ov,.cel-box')) return;
    var low = String(me).toLowerCase(), key = 'cel:' + low + ':' + ctx.y + ':' + ctx.g.id + '/' + ctx.p.id, first = !lsGet(key, null), seen = lsGet(key, null) || { stars: {} };
    seen.stars = seen.stars || {};
    // ครั้งแรก: ดาวของชุดที่เคยได้ 100% มาก่อนขึ้นที่การ์ดเลย ไม่ฉลองย้อนหลัง
    if (first) T.boards.forEach(function (b) { var e = b.kids[low]; if (e && e.score >= e.total) seen.stars[b.id] = 1; });
    var all = T.boards.length, champ = all && T.mine.pass >= all && !seen.all;
    var stars = T.boards.filter(function (b) { var e = b.kids[low]; return e && e.score >= e.total && !seen.stars[b.id]; });
    if (champ) seen.all = 1;
    stars.forEach(function (b) { seen.stars[b.id] = 1; });
    lsSet(key, seen);
    if (!champ && !stars.length) return;
    var lv = champ ? 3 : 1, title = champ ? tl('สุดยอด! ผ่านครบทุกชุดแล้ว') : tl('เต็ม 100% ชุดนี้!');
    celebrating = true;
    fireworks(lv, title, function () { celebrating = false; rewardBox(champ, stars); });
  }
  function rewardBox(champ, stars) {
    var parts = [];
    if (champ) parts.push('<li><b>' + tl('ได้ถ้วยแชมป์ 🏆') + '</b><br><span class="muted">' + tl('ถ้วยจะขึ้นข้างชื่อของคุณบน Score Board') + '</span></li>');
    if (stars.length) parts.push('<li><b>' + tl('ได้ดาว ⭐') + ' ' + (stars.length === 1 ? tl('ชุดนี้') : tl('{0} ชุด', stars.length)) + '</b><br><span class="muted">' +
      stars.map(function (b) { return esc(b.s.name + ' • ' + tParts(b.title).t); }).join('<br>') + '</span><br><span class="muted">' + tl('ดาวจะขึ้นที่ชุดนั้นในหน้าแบบฝึกหัด') + '</span></li>');
    var ov = document.createElement('div');
    ov.className = 'delov cel-box';
    ov.innerHTML = '<div class="delbox" role="dialog" aria-modal="true" aria-labelledby="rwtitle"><h2 id="rwtitle">' + tl('รางวัลที่ได้รับ') + '</h2><ul class="rwlist">' + parts.join('') + '</ul>' +
      '<div class="delact"><button type="button" class="btn alt" data-rwclose>' + tl('ปิด') + '</button></div></div>';
    document.body.appendChild(ov);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); document.removeEventListener('keydown', esck); }
    function esck(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', esck);
    ov.querySelector('[data-rwclose]').onclick = close;
    try { ov.querySelector('[data-rwclose]').focus(); } catch (e) {}
  }
  // ฉลอง: canvas เต็มจอ lv 3 = ครบทุกบท พลุยิงจนกดปิด, lv 2 = ปลดล็อก และ lv 1 = ดาว ใช้ปาร์ตี้ป๊อปเปอร์จากมุมล่าง
  function fireworks(lv, title, done) {
    var ov = document.createElement('div'), still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ov.className = 'cel-ov';
    ov.innerHTML = '<canvas></canvas><div class="cel-msg" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' + (lv === 3 ? '<div class="cel-ic big" aria-hidden="true">🏆</div>' : lv === 1 ? '<div class="cel-ic" aria-hidden="true">⭐</div>' : '') + '<div class="cel-t">' + esc(title) + '</div>' +
      '<button type="button" class="btn" data-celclose>' + tl('ปิด') + '</button></div>';
    document.body.appendChild(ov);
    var cv = ov.querySelector('canvas'), c2 = null, parts = [], raf = 0, timer = 0, shots = 0, stop = false;
    try { c2 = cv.getContext('2d'); } catch (e) {}
    var cols = ['#ff5a5f', '#ffb400', '#00a699', '#5b8def', '#c86dd7', '#ffd166', '#06d6a0'];
    function size() { cv.width = innerWidth; cv.height = innerHeight; }
    function burst() {
      var x = cv.width * (0.15 + Math.random() * 0.7), y = cv.height * (0.15 + Math.random() * 0.35), k = 40 + lv * 25, col = cols[shots++ % cols.length];
      for (var i = 0; i < k; i++) { var a = Math.PI * 2 * i / k, v = 2 + Math.random() * (2 + lv); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 60 + Math.random() * 30, c: Math.random() < 0.3 ? cols[i % cols.length] : col }); }
    }
    function popper() { // lv 1–2: ปาร์ตี้ป๊อปเปอร์ ยิงกระดาษสีจากมุมล่างซ้ายและขวา
      [0, 1].forEach(function (side) {
        var x = side ? cv.width : 0, y = cv.height;
        for (var i = 0; i < 70; i++) {
          var up = Math.sqrt(2 * 0.18 * cv.height * (0.4 + Math.random() * 0.45)), t = up / 0.18; // สูงราว 40–85% ของจอ
          parts.push({ x: x, y: y, vx: (side ? -1 : 1) * cv.width * (0.08 + Math.random() * 0.4) / t * 1.3, vy: -up, life: t + 40 + Math.random() * 50, c: cols[i % cols.length], w: 5, h: 9, g: 0.18 });
        }
      });
    }
    function tick() {
      if (stop) return;
      c2.clearRect(0, 0, cv.width, cv.height);
      parts = parts.filter(function (p) { return p.life > 0; });
      parts.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += p.g || 0.05; p.vx *= 0.985; p.life--; c2.globalAlpha = Math.max(0, Math.min(1, p.life / 40)); c2.fillStyle = p.c; c2.fillRect(p.x, p.y, p.w || 3, p.h || 3); });
      c2.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    }
    if (c2 && !still) {
      size(); addEventListener('resize', size);
      // ไป๊เลือก: พลุเฉพาะผ่านครบทุกบท ขั้นอื่นใช้ปาร์ตี้ป๊อปเปอร์ (10/20 บท ยิง 3 รอบ, 100% ยิงรอบเดียว)
      if (lv === 3) { burst(); burst(); timer = setInterval(function () { burst(); burst(); burst(); }, 400); }
      else { popper(); if (lv === 2) { var pops = 1; timer = setInterval(function () { popper(); if (++pops >= 3) clearInterval(timer); }, 900); } }
      raf = requestAnimationFrame(tick);
    }
    cheer(lv);
    function close() {
      stop = true; clearInterval(timer); cancelAnimationFrame(raf); removeEventListener('resize', size);
      document.removeEventListener('keydown', esck);
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      done();
    }
    function esck(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', esck);
    var b = ov.querySelector('[data-celclose]'); b.onclick = close;
    try { b.focus(); } catch (e) {}
  }
  // เสียงตาดา + ปรบมือสั้นๆ สร้างด้วย Web Audio (ไม่ต้องมีไฟล์เสียง) เล่นครั้งเดียว
  var celAudio = null;
  function cheer(lv) {
    var ac;
    function play() {
      var t0 = ac.currentTime + 0.05, sr = ac.sampleRate;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { // ตาดา
        var o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f;
        var t = t0 + i * 0.09; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + (i === 3 ? 0.9 : 0.3));
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 1);
      });
      var dur = 1.2 + lv * 0.6, buf = ac.createBuffer(1, Math.floor(sr * dur), sr), d = buf.getChannelData(0), claps = 25 + lv * 25; // ปรบมือ = เสียงซ่าสั้นๆ หลายครั้ง
      for (var c = 0; c < claps; c++) {
        var at = Math.floor(Math.random() * (d.length - sr * 0.05)), amp = 0.3 + Math.random() * 0.4;
        for (var j = 0; j < sr * 0.04; j++) d[at + j] += (Math.random() * 2 - 1) * amp * Math.exp(-j / (sr * 0.008));
      }
      var src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g2 = ac.createGain();
      src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.6; g2.gain.value = 0.5;
      src.connect(bp); bp.connect(g2); g2.connect(ac.destination); src.start(t0 + 0.4);
    }
    function later() { // เบราว์เซอร์ยังไม่ให้เล่นเสียงเอง: เล่นตอนแตะจอครั้งแรก
      var h = function () { document.removeEventListener('pointerdown', h, true); ac.resume().then(play, function () {}); };
      document.addEventListener('pointerdown', h, true);
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = celAudio || (celAudio = new AC());
      if (ac.state === 'running') return play();
      var p = ac.resume();
      if (p && p.then) p.then(function () { if (ac.state === 'running') play(); else later(); }, later); else later();
    } catch (e) {}
  }

  /* ---------- โหมดมืด ---------- */
  /* ---------- แป้นรหัส 4 หลัก ----------
     opt = { title, sub, note, cancel (href), onPin(pin, ui) } ui.err(msg) ล้างช่องแล้วขึ้นข้อความ */
  var pinKeys = null;
  document.addEventListener('keydown', function (e) { if (pinKeys) pinKeys(e); });
  function pinPad(opt) {
    render('<div class="pm-pin"><h2>' + esc(opt.title) + '</h2>' + (opt.sub ? '<p class="sub">' + esc(opt.sub) + '</p>' : '') +
      '<div class="pinboxes"><span></span><span></span><span></span><span></span></div><p class="pinmsg" role="alert"></p>' +
      '<div class="pinpad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button class="pk" data-d="' + n + '">' + n + '</button>'; }).join('') +
      '<span></span><button class="pk" data-d="0">0</button><button class="pk alt" data-del aria-label="' + tl('ลบ') + '">' + tl('ลบ') + '</button></div>' +
      (opt.note ? '<p class="pinnote">' + esc(opt.note) + '</p>' : '') +
      '<div class="actions" style="justify-content:center"><a class="btn alt" href="' + (opt.cancel || '#/') + '" data-pcancel>' + tl('ยกเลิก') + '</a></div></div>');
    var pin = '', busy = false, root = app.querySelector('.pm-pin');
    function show() { root.querySelectorAll('.pinboxes span').forEach(function (b, i) { b.className = i < pin.length ? 'on' : ''; }); }
    var ui = { err: function (m) { busy = false; pin = ''; show(); root.querySelector('.pinmsg').textContent = m; root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); },
      wait: function (m) { root.querySelector('.pinmsg').textContent = m || tl('กำลังตรวจ…'); } };
    function press(d) {
      if (busy) return;
      if (d === 'del') pin = pin.slice(0, -1); else if (pin.length < 4) pin += d;
      root.querySelector('.pinmsg').textContent = '';
      show();
      if (pin.length === 4) { busy = true; ui.wait(); setTimeout(function () { opt.onPin(pin, ui); }, 120); }
    }
    root.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { press(b.getAttribute('data-d')); }; });
    root.querySelector('[data-del]').onclick = function () { press('del'); };
    var cancel = root.querySelector('[data-pcancel]');
    cancel.onclick = function (e) { e.preventDefault(); if (location.hash === cancel.getAttribute('href')) route(); else location.hash = cancel.getAttribute('href'); };
    pinKeys = function (e) {
      if (!document.body.contains(root)) { pinKeys = null; return; }
      if (/^[0-9]$/.test(e.key)) { press(e.key); e.preventDefault(); } else if (e.key === 'Backspace') { press('del'); e.preventDefault(); }
    };
  }
  // ตั้งรหัสใหม่: ใส่ 2 รอบให้ตรงกัน แล้วเรียก done(pin)
  function newPin(title, sub, cancel, done) {
    pinPad({ title: title, sub: sub, cancel: cancel, note: tl('จำรหัสนี้ไว้ ใช้ทุกครั้งที่เข้าเว็บ ลืมรหัสให้บอกครู/ผู้ปกครองล้างรหัสให้'), onPin: function (p1) {
      pinPad({ title: tl('ใส่รหัสเดิมอีกครั้ง'), sub: tl('เพื่อยืนยันว่าจำได้'), cancel: cancel, onPin: function (p2, ui) {
        if (p2 !== p1) return newPin(title, tl('รหัสสองครั้งไม่ตรงกัน ตั้งใหม่อีกครั้ง'), cancel, done);
        done(p1, ui);
      } });
    } });
  }
  var NICK_RE = /^[A-Za-z]{2,12}$/;
  function netErr(ui) { ui.err(tl('เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่')); }
  function afterLogin() { pinKeys = null; if (location.hash === '#/') route(); else location.hash = '#/'; }

  /* ---------- หน้าตาแบบใหม่ (ui.css / ui.js) ---------- */
  var OPEN = {}; // กระดานที่กด "ดูครบ" ไว้
  var HINT = K('เพื่อนเห็นชื่อจริงบน Score Board แต่ไม่เห็นนามสกุล ถ้าไม่สะดวกใส่ชื่อจริง จะใส่ชื่ออะไรก็ได้');
  function lvName(ctx) { return nm(ctx.g) + ' ' + perName(ctx.p); }
  function perName(p) { return String(nm(p)).replace('ภาคเรียนที่ ', 'เทอม ').replace(' · ', ' '); }
  // ปีการศึกษาของเนื้อหาสอบ: จาก year ในไฟล์ช่วงสอบ ไม่มีก็ใช้ปีของตารางสอบ
  function yearOf(ctx) { return ctx.d.year || (ctx.ex.length ? ctx.exYear : '') || ''; }
  function sic(s) { return UI.icon(s.id, s.name); }
  function bar(p) { return '<span class="u-pb"><i style="width:' + Math.round((p || 0) * 100) + '%"></i></span>'; }
  function st(e) { return passed(e) ? '<span class="u-st u-ok">' + tl('ผ่าน') + '</span>' : '<span class="u-st">' + tl('ยังไม่ผ่าน') + '</span>'; }
  function dayGap(d) { return Math.round((Date.parse(d) - Date.parse(todayStr())) / 864e5); }
  function gapText(d) { var n = dayGap(d); return n < 0 ? tl('สอบแล้ว') : n === 0 ? tl('วันนี้') : n === 1 ? tl('พรุ่งนี้') : tl('อีก {0} วัน', n); }

  /* ---------- ชื่อจริงบน Score Board: เฉพาะคนที่กดรับทราบแล้ว ไม่มีนามสกุล ---------- */
  function firstName(real) {
    var t = String(real == null ? '' : real).trim().replace(/^(เด็กชาย|เด็กหญิง|ด\.?\s?ช\.?\s|ด\.\s?ช\.|ด\.?\s?ญ\.?\s|ด\.\s?ญ\.|นางสาว|น\.\s?ส\.|นาย\s|นาง\s|(master|miss|mr|mrs|ms)[.\s])\s*/i, '').trim();
    return t.split(/\s+/)[0].slice(0, 20);
  }
  var NAMES = null;
  function getNames() {
    if (!me || !(me.v >= 3)) return Promise.resolve({});
    var own = String(me.nick).toLowerCase();
    function mine(o) { var r = {}, f = firstName(me.real); for (var k in o) r[k] = o[k]; if (!me.admin) { if (me.show && f && f.toLowerCase() !== own) r[own] = f; else delete r[own]; } return r; }
    if (NAMES && Date.now() - NAMES.at < 300000) return Promise.resolve(mine(NAMES.o));
    return api('names', auth()).then(function (r) { if (r && r.r === 'ok') NAMES = { at: Date.now(), o: r.names || {} }; return mine(NAMES ? NAMES.o : {}); }).catch(function () { return mine(NAMES ? NAMES.o : {}); });
  }
  function nameCell(nick, N, cup) {
    var f = N[String(nick).toLowerCase()];
    return '<span class="u-k"><b>' + esc(nick) + (cup ? ' <span title="' + tl('ผ่านครบทุกชุด') + '">🏆</span>' : '') + '</b>' + (f ? '<small>(' + esc(f) + ')</small>' : '') + '</span>';
  }
  function rank1(r) { return '<span class="u-rk' + (r < 4 ? ' u-r' + r : '') + '">' + r + '</span>'; }
  // แถวของกระดาน: คะแนนเท่ากันอยู่แถวเดียวกัน limit = จำนวนอันดับที่โชว์
  function groupsOf(list) {
    var g = [];
    list.forEach(function (k) { var p = g[g.length - 1]; if (p && p.rank === k.rank) p.kids.push(k); else g.push({ rank: k.rank, kids: [k] }); });
    g.forEach(function (x) { x.kids.sort(function (a, b) { return a.kid.toLowerCase() < b.kid.toLowerCase() ? -1 : 1; }); });
    return g;
  }
  function bRows(groups, N, champ, cells) {
    var own = isParent() ? '' : String(kid()).toLowerCase();
    return groups.map(function (g) {
      return '<tr' + (g.kids.some(function (k) { return k.kid.toLowerCase() === own; }) ? ' class="u-meR"' : '') + '><td>' + rank1(g.rank) + '</td><td>' +
        g.kids.map(function (k) { return nameCell(k.kid, N, champ && champ[k.kid.toLowerCase()]); }).join('') + '</td>' + cells(g.kids) + '</tr>';
    }).join('');
  }
  function overallHtml(T, N, limit) {
    if (!T.overall.length) return '<p class="u-mut u-pad">' + tl('ยังไม่มีใครทำแบบฝึกหัด') + '</p>';
    return '<table><thead><tr><th>' + tl('อันดับ') + '</th><th>' + tl('ชื่อ') + '</th><th class="u-r">' + tl('คะแนนรวม') + '</th><th class="u-r">' + tl('ผ่าน') + '</th></tr></thead><tbody>' +
      bRows(groupsOf(T.overall).slice(0, limit || 9999), N, T.champ, function (ks) {
        var ps = ks.map(function (k) { return k.pass; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
        return '<td class="u-r"><b>' + pct(ks[0].pct) + '</b></td><td class="u-r">' + ps.join(', ') + '/' + T.boards.length + '</td>';
      }) + '</tbody></table>';
  }
  // การ์ดกระดานหนึ่งใบ โชว์ 5 อันดับ กดดูครบได้
  function boardCard(id, head, list, N, champ, cells, color) {
    var g = groupsOf(list), op = OPEN[id];
    return '<section class="u-card"><header class="u-sj"' + color + '>' + head + '</header>' + (g.length ? '<table><tbody>' + bRows(op ? g : g.slice(0, 5), N, champ, cells) + '</tbody></table>' : '<p class="u-mut u-pad">' + tl('ยังไม่มีใครทำ') + '</p>') +
      (g.length > 5 ? '<button type="button" class="u-more" data-open="' + esc(id) + '">' + (op ? tl('ย่อ') : tl('ดูครบ {0} อันดับ', g.length)) + '</button>' : '') + '</section>';
  }

  /* ---------- popup แรก: เปิดทุก 30 วันต่อเครื่อง หรือเมื่อข้อความเปลี่ยน (เปลี่ยน DISC_V) ---------- */
  var DISC_V = 1, discOpen = false, discOk = false;
  function accepted() {
    if (!me || !(me.v >= 3) || me.show || me.admin) return;
    me.show = true; lsSet(SESS, me);
    api('accept', auth()).then(function (r) { if (!r || r.r !== 'ok') throw 0; NAMES = null; }).catch(function () { if (me) { me.show = false; lsSet(SESS, me); } });
  }
  function disclaimer() {
    var d = lsGet('acp:disc', null), fresh = d && d.v === DISC_V && Date.now() - d.t < 30 * 864e5;
    var need = me && me.v >= 3 && me.show === false && !me.admin; // สมัครก่อนมีข้อความนี้: ต้องกดรับทราบก่อน ชื่อจริงถึงขึ้นให้เพื่อนเห็น
    if (discOpen) return;
    if (discOk) return accepted();
    if (fresh && !need) return;
    discOpen = true; discDraw();
  }
  function discDraw() {
    UI.dlg('<div class="u-dh"><h1 id="dlgt">' + tl('ก่อนเริ่มใช้งาน') + '</h1><button type="button" class="u-hb u-lng" data-lng' + UI.langAttr() + '>' + UI.langFace() + '</button></div><p>' + tl('เว็บนี้ทำไว้ให้เด็กๆ ทบทวนบทเรียน ไม่ใช่เว็บของโรงเรียน') + '</p>' +
      '<div><h2>' + tl('เนื้อหาและเฉลย') + '</h2><ul><li>' + tl('เนื้อหาอาจไม่ตรงกับที่สอบจริง ขึ้นอยู่กับปีการศึกษา') + '</li><li>' + tl('เฉลยบางข้ออาจผิด') + '</li></ul></div>' +
      '<div><h2>' + tl('ชื่อและคะแนน') + '</h2><ul><li>' + tl('ชื่อเล่น ชื่อจริง (ไม่มีนามสกุล) และคะแนน จะแสดงบน Score Board ให้เพื่อนที่ล็อกอินเห็น') + '</li><li><b>' + tl('ถ้าไม่สะดวกใส่ชื่อจริง จะใส่ชื่ออะไรก็ได้') + '</b></li></ul></div>' +
      '<button type="button" class="u-btn u-p" data-disc>' + tl('รับทราบ') + '</button>', true);
    document.querySelector('[data-lng]').onclick = function () { UI.on.lang(); document.querySelector('[data-lng]').focus(); }; // popup บังปุ่มที่หัวเว็บ จึงมีปุ่มเดียวกันในนี้
    document.querySelector('[data-disc]').onclick = function () { discOpen = false; discOk = true; lsSet('acp:disc', { t: Date.now(), v: DISC_V }); UI.close(); accepted(); };
  }

  /* ---------- เข้าสู่ระบบ ---------- */
  function loginPage(msg) {
    setCrumbs([]);
    var last = lsGet('acp:lastNick', '');
    page('<div class="u-login"><section class="u-card"><img class="u-ban" src="assets/logo/banner-login.jpg" alt="ACP-Tutor" width="1040" height="256"><header><h2>' + tl('เข้าสู่ระบบ') + '</h2></header><form class="u-form" data-login>' + (msg ? '<p class="u-note">' + esc(msg) + '</p>' : '') +
      '<label class="u-fld">' + tl('ชื่อเล่นภาษาอังกฤษ') + '<input class="u-in" name="nick" autocomplete="username" autocapitalize="words" spellcheck="false" maxlength="12" value="' + esc(last) + '" placeholder="' + tl('เช่น Pune') + '" required></label>' +
      '<p class="u-err fmsg" role="alert"></p><button class="u-btn u-p u-wide" type="submit">' + tl('ต่อไป') + '</button><p class="u-mut">' + tl('ยังไม่มีชื่อ?') + ' <a href="#/register">' + tl('สมัครใหม่') + '</a></p></form></section>' +
      '<section class="u-card u-free"><a class="u-btn u-wide" href="#/free">' + UI.svg('pad') + tl(FREE) + '</a><small class="u-mut">' + tl('ไม่ต้องสมัคร') + '</small></section></div>');
    ACPOK = false;
    var f = app.querySelector('[data-login]');
    if (!last && !discOpen) try { f.nick.focus(); } catch (e) {}
    f.onsubmit = function (e) {
      e.preventDefault();
      var nick = f.nick.value.trim();
      if (!NICK_RE.test(nick)) { f.querySelector('.fmsg').textContent = tl('ชื่อต้องเป็นตัวอักษรภาษาอังกฤษ A–Z 2–12 ตัว ไม่มีเว้นวรรค'); return; }
      askPin(nick);
    };
  }
  var PNICK = ''; // ชื่อที่พิมพ์ไว้ก่อนถึงหน้าใส่รหัส ใช้ตอนเปลี่ยนภาษา
  function askPin(nick) {
    PNICK = nick;
    pinPad({ title: tl('รหัส 4 หลักของ {0}', nick), cancel: '#/login', onPin: function (pin, ui) {
      pinHash(nick, pin).then(function (h) {
        return api('login', { nick: nick, pin: h }).then(function (r) {
          if (r.r === 'ok') { checked = true; setMe(r, h); return afterLogin(); }
          if (r.r === 'nouser') return loginPage(tl('ไม่พบชื่อ {0} ตรวจตัวสะกด หรือกดสมัครใหม่', nick));
          if (r.r === 'nopin') { // ชื่อเดิมที่ยังไม่มีรหัส หรือผู้ดูแลล้างรหัสให้: ตั้งรหัสใหม่
            return pinPad({ title: tl('ตั้งรหัสใหม่ของ {0}', nick), sub: tl('ชื่อนี้ยังไม่มีรหัส ใส่รหัสเดิมอีกครั้งเพื่อตั้งเป็นรหัสใหม่'), cancel: '#/login', onPin: function (p2, ui2) {
              if (p2 !== pin) return ui2.err(tl('รหัสไม่ตรงกับครั้งแรก ลองใหม่'));
              api('setPin', { nick: nick, pin: h }).then(function (s) {
                if (s.r !== 'ok') return ui2.err(tl('ตั้งรหัสไม่สำเร็จ ลองใหม่'));
                return api('login', { nick: nick, pin: h }).then(function (r2) { if (r2.r !== 'ok') return ui2.err(tl('เข้าไม่ได้ ลองใหม่')); checked = true; setMe(r2, h); afterLogin(); });
              }, function () { netErr(ui2); });
            } });
          }
          ui.err(tl('รหัสไม่ถูก ลองใหม่'));
        });
      }).catch(function () { netErr(ui); });
    } });
  }

  /* ---------- สมัครใหม่ / ยืนยันชั้นปีใหม่ ---------- */
  function gradeSel(val) {
    return '<select class="u-in" name="grade" required><option value="">' + tl('เลือกชั้น') + '</option>' + (CAT.grades || []).map(function (g) {
      return '<option value="' + esc(g.id) + '"' + (g.id === val ? ' selected' : '') + '>' + esc(nm(g)) + '</option>';
    }).join('') + '</select>';
  }
  function roomSel(val) {
    var o = '<select class="u-in" name="room" required><option value="">' + tl('เลือกห้อง') + '</option>';
    for (var i = 1; i <= 10; i++) o += '<option value="' + i + '"' + (Number(val) === i ? ' selected' : '') + '>' + tl('ห้อง {0}', i) + '</option>';
    return o + '</select>';
  }
  function realParts(real) { // "ด.ช. กร ใจดี" → ["ด.ช. กร", "ใจดี"]
    var r = String(real || '').trim(), f = firstName(r), i = f ? r.indexOf(f) + f.length : r.length;
    while (i < r.length && !/\s/.test(r.charAt(i))) i++;
    return [r.slice(0, i), r.slice(i).trim()];
  }
  function realFields(real) {
    var p = realParts(real);
    return '<div class="u-two"><label class="u-fld">' + tl('ชื่อจริง (ภาษาไทยได้)') + '<input class="u-in" name="real" maxlength="30" autocomplete="off" value="' + esc(p[0]) + '" required></label>' +
      '<label class="u-fld">' + tl('นามสกุล (เพื่อนไม่เห็น)') + '<input class="u-in" name="last" maxlength="29" autocomplete="off" value="' + esc(p[1]) + '"></label></div><p class="u-mut u-sm">' + tl(HINT) + '</p>';
  }
  function realVal(f) { return (f.real.value.trim() + ' ' + f.last.value.trim()).trim(); }
  function classFields(g, room, year) { return '<div class="u-two"><label class="u-fld">' + tl('ชั้น') + (year ? ' ' + tl('(ปี {0})', yr(year)) : '') + gradeSel(g) + '</label><label class="u-fld">' + tl('ห้อง') + roomSel(room) + '</label></div>'; }
  function rbField(v) { return '<label class="u-fld">' + tl('ชื่อใน Roblox (ไม่ใส่ก็ได้)') + '<input class="u-in" name="rb" maxlength="21" autocomplete="off" spellcheck="false" value="' + esc(v || '') + '" placeholder="' + tl('เพื่อนที่เข้าสู่ระบบจะเห็น') + '"></label>'; }
  var RB_RE = /^[A-Za-z0-9_]{3,20}$/;
  var REG = null; // ค่าที่กรอกค้างไว้ ตอนกลับมาแก้
  var ACPOK = false; // ตอบแล้วว่าเรียนที่ ACP ถามใหม่ทุกครั้งที่กลับไปหน้าเข้าสู่ระบบ
  // สมัครได้เฉพาะเด็ก ACP: ถามก่อน ไม่ใช่ = ไปหน้าเล่นเกมฟรี
  function askAcpPage() {
    setCrumbs([]);
    page('<div class="u-login"><section class="u-card"><header><h2>' + tl('เรียนที่ ACP ไหม') + '</h2></header><div class="u-form">' +
      '<div class="u-note u-disc"><p>' + tl('เว็บนี้ทำขึ้นเองเพื่อช่วยลูกและเพื่อนๆ ทบทวนบทเรียน') + ' <b>' + tl('ไม่ใช่เว็บทางการของโรงเรียน') + '</b></p>' +
      '<p>' + tl('เนื้อหาและตารางสอบอ้างอิงตามของ ACP จึงเปิดให้สมัครเฉพาะนักเรียน ACP') + '</p><p>' + tl('เพื่อนโรงเรียนอื่นเล่นเกมสื่อการสอนได้ฟรี ไม่ต้องสมัคร') + '</p></div>' +
      '<button type="button" class="u-btn u-p u-wide" data-acp>' + tl('ใช่ เรียนที่ ACP') + '</button><a class="u-btn u-wide" href="#/free">' + tl('ไม่ใช่ ไปเล่นเกมฟรี') + '</a>' +
      '<p class="u-mut">' + tl('มีชื่อแล้ว?') + ' <a href="#/login">' + tl('เข้าสู่ระบบ') + '</a></p></div></section></div>');
    app.querySelector('[data-acp]').onclick = function () { ACPOK = true; registerPage(); };
  }
  /* ---------- เล่นเกมฟรี (เด็กโรงเรียนอื่น) ---------- */
  function freePage() {
    setCrumbs([]);
    page('<div class="u-login"><section class="u-card"><header><h2>' + tl(FREE) + '</h2></header><form class="u-form" data-free>' +
      '<label class="u-fld">' + tl('ชื่อเล่น (ไม่ต้องใส่ชื่อจริง)') + '<input class="u-in" name="nick" maxlength="20" autocomplete="off" spellcheck="false" required></label>' +
      '<div class="u-two"><label class="u-fld">' + tl('อายุ (ปี)') + '<input class="u-in" name="age" type="number" inputmode="numeric" min="1" max="99" step="1" autocomplete="off" required></label><label class="u-fld">' + tl('ชั้น') + gradeSel('') + '</label></div>' +
      '<label class="u-fld">' + tl('โรงเรียน') + '<input class="u-in" name="school" maxlength="60" autocomplete="off" spellcheck="false" required></label>' +
      '<p class="u-err fmsg" role="alert"></p><button class="u-btn u-p u-wide" type="submit">' + tl('เข้าไปเล่นเกม') + '</button>' +
      '<p class="u-mut u-sm">' + tl('เก็บข้อมูลนี้กับชื่อเกมที่เปิดเล่นไว้ดูว่าใครมาเล่นบ้าง ไม่แสดงบนเว็บ') + '</p><p class="u-mut">' + tl('เรียนที่ ACP?') + ' <a href="#/login">' + tl('เข้าสู่ระบบ') + '</a></p></form></section></div>');
    var f = app.querySelector('[data-free]'); f.noValidate = true;
    f.onsubmit = function (e) {
      e.preventDefault();
      var g = { nick: f.nick.value.trim(), age: Number(f.age.value), school: f.school.value.trim(), grade: f.grade.value };
      var bad = !g.nick ? tl('ใส่ชื่อเล่นด้วย') : !(g.age >= 1 && g.age <= 99 && g.age % 1 === 0) ? tl('ใส่อายุเป็นตัวเลข เช่น 8') : !g.grade ? tl('เลือกชั้น') : !g.school ? tl('ใส่ชื่อโรงเรียนด้วย') : '';
      if (bad) { f.querySelector('.fmsg').textContent = bad; return; }
      guest = g; lsSet(GUEST, g); location.hash = '#/games';
    };
  }
  // จดว่าใครเปิดเกมอะไร ลงแท็บ FreeGames_Log (Apps Script รุ่น 8 ขึ้นไป รุ่นเก่ากว่ายังไม่มีที่เก็บ = ไม่ส่ง) เกมเดิมภายใน 1 นาทีนับครั้งเดียว
  var VISIT = {};
  function logVisit(name) {
    if (Date.now() - (VISIT[name] || 0) < 60000) return;
    VISIT[name] = Date.now();
    var g = guest; serverV().then(function (v) { if (v >= 8) postSheet({ type: 'visit', nick: g.nick, age: g.age, school: g.school, grade: g.grade, game: name }); });
  }
  function registerPage(msg) {
    setCrumbs([]);
    var v = REG || {};
    page('<div class="u-login" style="max-width:calc(32*var(--u))"><section class="u-card"><header><h2>' + tl('สมัครใหม่') + '</h2></header><form class="u-form" data-reg>' + (msg ? '<p class="u-note">' + esc(msg) + '</p>' : '') +
      '<label class="u-fld">' + tl('ชื่อเล่นภาษาอังกฤษ (ใช้เข้าเว็บ)') + '<input class="u-in" name="nick" maxlength="12" autocapitalize="words" autocomplete="off" spellcheck="false" value="' + esc(v.nick || '') + '" placeholder="' + tl('A–Z 2–12 ตัว') + '" required></label>' +
      realFields(v.real) + classFields(v.grade, v.room, acadYear()) + rbField(v.rb) +
      '<p class="u-err fmsg" role="alert"></p><button class="u-btn u-p u-wide" type="submit">' + tl('ตั้งรหัส 4 ตัว') + '</button><p class="u-mut">' + tl('มีชื่อแล้ว?') + ' <a href="#/login">' + tl('เข้าสู่ระบบ') + '</a></p></form></section></div>');
    var f = app.querySelector('[data-reg]');
    f.onsubmit = function (e) {
      e.preventDefault();
      var r = { nick: f.nick.value.trim(), real: realVal(f), grade: f.grade.value, room: f.room.value, rb: f.rb.value.trim().replace(/^@+/, '') };
      var bad = !NICK_RE.test(r.nick) ? tl('ชื่อเล่นต้องเป็นตัวอักษรภาษาอังกฤษ A–Z 2–12 ตัว ไม่มีเว้นวรรค') : r.nick.toLowerCase() === 'pyte' ? tl('ชื่อนี้ใช้ไม่ได้ ลองชื่ออื่น') :
        !f.real.value.trim() ? tl('ใส่ชื่อจริงด้วย') : !r.grade || !r.room ? tl('เลือกชั้นและห้อง') : r.rb && !RB_RE.test(r.rb) ? tl('ชื่อ Roblox ใช้ได้เฉพาะ A–Z ตัวเลข และ _ ยาว 3–20 ตัว') : '';
      if (bad) { f.querySelector('.fmsg').textContent = bad; return; }
      REG = r;
      newPin(tl('ตั้งรหัส 4 หลักของ {0}', r.nick), '', '#/register', function (pin, ui) {
        pinHash(r.nick, pin).then(function (h) {
          return api('register', { nick: r.nick, pin: h, real: r.real, grade: r.grade, room: r.room, rb: r.rb, ok: '1' }).then(function (res) {
            if (res.r === 'ok') { REG = null; checked = true; setMe(res, h); return afterLogin(); }
            registerPage(res.r === 'exists' ? tl('มีคนใช้ชื่อ {0} แล้ว ลองชื่ออื่น (ถ้าเป็นชื่อของคุณ ให้กลับไปเข้าสู่ระบบ)', r.nick) : res.r === 'reserved' ? tl('ชื่อนี้ใช้ไม่ได้ ลองชื่ออื่น') : tl('ข้อมูลไม่ครบหรือไม่ถูกต้อง ตรวจอีกครั้ง'));
          });
        }).catch(function () { netErr(ui); });
      });
    };
  }
  // ต้นปีการศึกษาใหม่ (หรือชื่อเดิมที่ยังไม่มีชื่อจริง): ยืนยันชั้น/ห้องปีนี้ ประวัติปีก่อนยังอยู่
  function nextGrade(g) { var ids = (CAT.grades || []).map(function (x) { return x.id; }), i = ids.indexOf(g); return i >= 0 && ids[i + 1] ? ids[i + 1] : g; }
  function welcomePage() {
    setCrumbs([]);
    var g = me.grade || (me.lastGrade ? (me.lastYear < me.year ? nextGrade(me.lastGrade) : me.lastGrade) : '');
    page('<div class="u-login" style="max-width:calc(32*var(--u))"><section class="u-card"><header><h2>' + tl('สวัสดี {0}', esc(me.nick)) + '</h2></header><form class="u-form" data-wel>' +
      (me.needEnroll ? '<p>' + tl('ปีการศึกษา {0} เรียนชั้นไหน ห้องอะไร', yr(me.year)) + (me.lastGrade ? ' <small>' + tl('(ปีที่แล้ว {0})', esc(classText(me.lastGrade))) + '</small>' : '') + '</p>' + classFields(g, me.room) : '') +
      (me.needReal ? realFields('') : '') +
      '<p class="u-err fmsg" role="alert"></p><button class="u-btn u-p u-wide" type="submit">' + tl('บันทึก') + '</button><button class="u-btn u-wide" type="button" data-out>' + tl('ไม่ใช่ฉัน') + '</button></form></section></div>');
    var f = app.querySelector('[data-wel]'), err = f.querySelector('.fmsg');
    f.querySelector('[data-out]').onclick = logout;
    f.onsubmit = function (e) {
      e.preventDefault();
      var q = {};
      if (me.needEnroll) { q.grade = f.grade.value; q.room = f.room.value; if (!q.grade || !q.room) { err.textContent = tl('เลือกชั้นและห้อง'); return; } }
      if (me.needReal) { if (!f.real.value.trim()) { err.textContent = tl('ใส่ชื่อจริงด้วย'); return; } q.real = realVal(f); q.ok = '1'; }
      err.textContent = tl('กำลังบันทึก…');
      api('profile', withAuth(q)).then(function (r) {
        if (r.r !== 'ok') { err.textContent = tl('บันทึกไม่สำเร็จ ตรวจข้อมูลแล้วลองใหม่'); return; }
        setMe(r); lsSet(lvlKey(), null); afterLogin();
      }, function () { err.textContent = tl('เชื่อมต่อไม่ได้ ลองใหม่'); });
    };
  }

  /* ---------- หน้าแรก: แบบฝึกหัด + Score Board ---------- */
  function homePage() {
    setCrumbs([]);
    loading();
    var hash = location.hash;
    curCtx().then(function (ctx) {
      if (location.hash !== hash) return;
      if (!ctx || ctx.none) return page('<div class="u-pg"><p class="u-note">' + tl('ยังไม่มีเนื้อหาของ {0} เลือกดูชั้นอื่นได้จากช่องเลือกระดับด้านบน', esc(ctx && ctx.g ? nm(ctx.g) : tl('ชั้นนี้'))) + '</p></div>');
      return Promise.all([sheetRows(ctx), getNames()]).then(function (r) {
        if (location.hash !== hash) return;
        var T = prTable(ctx, r[0]), low = String(kid()).toLowerCase(), exAt = examMap(ctx);
        var up = ctx.ex.filter(function (x) { return x.date >= todayStr() && subjectOf(ctx, x.subject); }), d = up.map(function (x) { return x.date; }).sort()[0];
        var now = up.filter(function (x) { return x.date === d; }).sort(function (a, b) { return examAt(a) - examAt(b); }).map(function (x) { return subjectOf(ctx, x.subject).name; });
        page('<div class="u-pg"><div class="u-exam"><p>' + (d ? '<b>' + gapText(d) + ' ' + tl('สอบ {0} วิชา', now.length) + '</b> ' + thDate(d) + '<br><small>' + now.map(esc).join(', ') + '</small>' :
          '<b>' + esc(lvName(ctx)) + '</b><br><small>' + (ctx.ex.length ? tl('สอบเสร็จแล้ว') : tl('ยังไม่มีตารางสอบของช่วงนี้')) + '</small>') + '</p><div class="u-bs">' +
          (ctx.ex.length ? '<a class="u-btn" href="#/timetable">' + UI.svg('cal') + tl('ตารางสอบ') + '</a>' : '') + (hasScope(ctx) ? '<a class="u-btn" href="#/scope">' + UI.svg('list') + tl('เนื้อหาสอบ') + '</a>' : '') + '</div></div>' +
          '<div class="u-home"><section class="u-card"><header><h2>' + tl('ฝึกทำแบบฝึกหัด') + '</h2>' + (T.mine ? '<small>' + tl('ผ่านแล้ว {0}/{1} ชุด', T.mine.pass, T.boards.length) + '</small>' : '') + '</header>' +
          (T.subs.map(function (s) {
            var bs = T.boards.filter(function (b) { return b.s === s; }), p = bs.filter(function (b) { return !isParent() && passed(b.kids[low]); }).length, x = exAt[s.id];
            return '<a class="u-row" href="#/s/' + s.id + '"' + UI.sty(s.color) + '>' + sic(s) + '<span class="u-t">' + esc(s.name) + (x ? '<small>' + tl('สอบ') + ' ' + thDate(x.date) + (x.time ? ' ' + tl('{0} น.', esc(x.time)) : '') + '</small>' : '') + '</span>' +
              '<span class="u-n">' + tl('{0}/{1} ชุด', p, bs.length) + bar(p / bs.length) + '</span>' + UI.svg('go') + '</a>';
          }).join('') || '<p class="u-mut u-pad">' + tl('ช่วงนี้ยังไม่มีแบบฝึกหัด') + '</p>') + '</section>' +
          '<section class="u-card"><header><h2>Score Board</h2><a href="#/board">' + tl('ดูทั้งหมด') + '</a></header>' + overallHtml(T, r[1], 5) + '</section></div>' + (ctx.d.notice ? '<p class="u-mut u-sm">' + rich(LANG.pick(ctx.d, 'notice')) + '</p>' : '') + '</div>');
      });
    }).catch(failed);
  }
  function examMap(ctx) { var m = {}; ctx.ex.forEach(function (x) { m[x.subject] = x; }); return m; }
  function hasScope(ctx) { return (ctx.d.subjects || []).some(function (s) { return s.scope; }); }

  /* ---------- ตารางสอบ / เนื้อหาสอบ ---------- */
  function examPage(ctx, tab) {
    setCrumbs([]);
    var at = examMap(ctx), subs = orderedSubjects(ctx), y = tab === 'scope' ? yearOf(ctx) : ctx.exYear, h;
    if (tab === 'scope') {
      h = hasScope(ctx) ? '<div class="u-g2">' + subs.filter(function (s) { return s.scope; }).map(function (s) {
        return '<section class="u-card"><header class="u-sj"' + UI.sty(s.color) + '><h2 class="u-hi">' + sic(s) + esc(s.name) + '</h2>' + (at[s.id] ? '<small class="u-nw">' + tl('สอบ') + ' ' + thDate(at[s.id].date) + '</small>' : '') + '</header><ul class="u-scope">' +
          String(s.scope).split(/\s*•\s*/).filter(Boolean).map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('') + '</ul></section>';
      }).join('') + '</div>' : '<p class="u-note">' + tl('ยังไม่มีเนื้อหาสอบของช่วงนี้') + '</p>';
    } else {
      var days = ctx.ex.map(function (x) { return x.date; }).filter(function (d, i, a) { return a.indexOf(d) === i; }).sort();
      h = days.length ? '<section class="u-card">' + days.map(function (d) {
        return '<div class="u-day"><b>' + thDate(d) + '<small>' + gapText(d) + '</small></b><div class="u-chips">' + subs.filter(function (s) { return at[s.id] && at[s.id].date === d; }).map(function (s) {
          return '<span class="u-chip"' + UI.sty(s.color) + '><i></i>' + esc(s.name) + (at[s.id].time ? ' <small>' + tl('{0} น.', esc(at[s.id].time)) + '</small>' : '') + '</span>';
        }).join('') + '</div></div>';
      }).join('') + '</section>' : '<p class="u-note">' + tl('ยังไม่มีตารางสอบของช่วงนี้') + '</p>';
    }
    page('<div class="u-pg"><h1>' + (tab === 'scope' ? tl('เนื้อหาสอบ') : tl('ตารางสอบ')) + ' <span>' + esc(lvName(ctx)) + (y ? ' ' + tl('ปีการศึกษา {0}', yr(y)) : '') + '</span></h1><div class="u-chips">' +
      '<a class="u-chip" href="#/timetable" aria-pressed="' + (tab !== 'scope') + '">' + UI.svg('cal') + tl('ตารางสอบ') + '</a><a class="u-chip" href="#/scope" aria-pressed="' + (tab === 'scope') + '">' + UI.svg('list') + tl('เนื้อหาสอบ') + '</a></div>' + h + '</div>');
  }

  /* ---------- หน้าวิชา: รายการแบบฝึกหัด ---------- */
  function subjectPage(ctx, s) {
    setCrumbs([]);
    loading();
    var hash = location.hash, mine = isParent() ? '' : String(kid()).toLowerCase();
    sheetRows(ctx).then(function (rows) {
      if (location.hash !== hash || quiz) return;
      var bs = prTable(ctx, rows, { subs: [s] }).boards, ok = bs.filter(function (b) { return passed(b.kids[mine]); }).length;
      page('<div class="u-pg"><section class="u-card"><header class="u-sj u-sp"' + UI.sty(s.color) + '><h2 class="u-hi">' + sic(s) + esc(s.name) + '</h2><small class="u-nw">' + tl('ผ่านแล้ว {0}/{1} ชุด', ok, bs.length) + '</small><a class="u-btn u-prt" href="#/print/' + s.id + '">' + UI.svg('print') + tl('พิมพ์ / PDF') + '</a></header>' +
        bs.map(function (b) {
          var e = b.kids[mine], L = isVip() && lastOf(ctx.g.id, ctx.p.id, b.id), p = tParts(b.title, b.topics), sub = [tl('{0} ข้อ', b.total)].concat(p.d).join(' • ');
          return '<div class="u-row u-lk"' + UI.sty(s.color) + '><span class="u-t u-one"><a href="' + b.href + '">' + esc(p.t) + '</a>' + (e && e.score >= e.total ? ' <span title="' + tl('ได้ดาว 100%') + '">⭐</span>' : '') +
            '<small title="' + esc(sub) + '">' + esc(sub) + '</small>' + (needRedo(b.id, e && e.last) ? '<span class="u-st u-new">' + tl('อัปเดตแบบฝึกหัด') + '</span>' : '') + '</span>' +
            (L ? '<a class="u-last" href="' + b.href + '/last">' + tl('ผลล่าสุด') + '</a>' : '') +
            (e ? '<span class="u-nr">' + st(e) + '</span><span class="u-n"><b>' + e.score + '/' + e.total + '</b>' + bar(e.pct) + '</span>' : '<span class="u-n u-mut">' + tl('ยังไม่ทำ') + '</span>') + UI.svg('go') + '</div>';
        }).join('') + '</section><p class="u-mut u-sm">' + tl('ผ่าน = ได้ 70% ขึ้นไป ใช้คะแนนดีที่สุดของรอบที่ทำครบทั้งชุด') + '</p><div class="u-bs"><a class="u-btn" href="#/">' + tl('กลับหน้าแรก') + '</a>' +
        (isVip() && hasLessons(s) ? '<a class="u-btn" href="#/lessons/' + s.id + '">' + tl('ทบทวนบทเรียนวิชานี้') + '</a>' : '') + (isVip() ? '<a class="u-btn" href="#/weak/' + s.id + '">' + tl('ข้อที่เคยผิด') + '</a>' : '') +
        '<a class="u-btn" href="#/board/' + s.id + '">' + tl('Score Board วิชานี้') + '</a></div></div>');
      prCelebrate(prTable(ctx, rows), kid(), ctx);
    }).catch(failed);
  }

  /* ---------- พิมพ์ / PDF: ใช้โจทย์ชุดเดียวกับหน้าเว็บ (JSON) พิมพ์ผ่านเบราว์เซอร์ แล้วเลือก Save as PDF ได้ ---------- */
  var PR_PICK = {}; // ข้อที่สุ่มได้ของข้อสอบรวม Lv1 จำไว้ระหว่างเปิดหน้านี้ เฉลยจะได้ตรงกับโจทย์
  function printPicks(b, qs) {
    var all = qs.map(function (_, i) { return i; });
    if (!b.exam || b.total >= qs.length) return all;
    var k = b.id + '|' + quizSig(qs);
    if (!PR_PICK[k]) PR_PICK[k] = shuffle(all).slice(0, b.total).sort(function (a, c) { return a - c; }); // เรียงตามบท ข้อที่ใช้เรื่องเดียวกันจะได้อยู่ติดกัน
    return PR_PICK[k];
  }
  function printQ(q, n, lang) {
    var body;
    if (isNum(q)) body = '<div class="pr-num">' + (lang === 'en' ? 'Answer' : 'ตอบ') + ' <i></i>' + (q.unit ? esc(q.unit) : '') + '</div>';
    else {
      var longest = Math.max.apply(null, q.choices.map(function (c) { return plain(c).length; }));
      body = '<div class="pr-c' + (longest < 18 ? ' two' : '') + '">' + q.choices.map(function (c, j) { return '<div><span>' + keysFor(lang)[j] + '.</span><span>' + rich(c) + '</span></div>'; }).join('') + '</div>';
    }
    return '<div class="pr-q"><span class="pr-n">' + n + '.</span>' + figHtml(q).replace(/ loading="lazy"/g, '') + '<div>' + rich(q.q) + '</div>' + body + '</div>';
  }
  function printSheet(ctx, s, b, qs, key) {
    var out = [], cols = [], n = qs.length;
    function flush() { if (cols.length) out.push('<div class="pr-cols">' + cols.join('') + '</div>'); cols = []; }
    qs.forEach(function (q, i) {
      var prev = i ? qs[i - 1].passage : '';
      if ((q.passage || '') !== (prev || '')) flush(); // เรื่องให้อ่านพิมพ์ครั้งเดียว เต็มความกว้าง
      if (q.passage && q.passage !== prev) {
        var to = i; while (to + 1 < n && qs[to + 1].passage === q.passage) to++;
        out.push('<div class="pr-pass"><b class="pr-ph">' + (s.lang === 'en' ? 'Read and answer ' : 'อ่านแล้วตอบข้อ ') + (i + 1) + (to > i ? '–' + (to + 1) : '') + '</b>' + rich(q.passage) + '</div>');
      }
      if (q.img && [].concat(q.img).length > 2) { flush(); out.push('<div class="pr-full">' + printQ(q, i + 1, s.lang) + '</div>'); }
      else cols.push(printQ(q, i + 1, s.lang));
    });
    flush();
    var t = tParts(b.title), name = esc(s.name) + (t.t === s.name ? '' : ' • ' + esc(t.t));
    return '<h1>' + name + (t.d.length ? ' (' + esc(t.d.join(' • ')) + ')' : '') + '</h1><p class="pr-sub">' + esc(lvName(ctx)) + ' • ' + tl('{0} ข้อ', n) + '</p>' +
      '<div class="pr-who"><span>' + tl('ชื่อ') + ' <i></i></span><span>' + tl('ห้อง') + ' <i></i></span><span>' + tl('คะแนน') + ' <i></i>/ ' + n + '</span></div>' + out.join('') +
      '<p class="pr-foot">ACP-Tutor • ' + tl('เนื้อหาอาจไม่ตรงกับที่สอบจริง เฉลยบางข้ออาจผิด') + '</p>' +
      (key ? '<section class="pr-key"><h2>' + tl('เฉลย {0}', name) + '</h2><div class="pr-cols">' + qs.map(function (q, i) {
        return '<div class="pr-q"><span class="pr-n">' + (i + 1) + '.</span><b>' + (isNum(q) ? '' : keysFor(s.lang)[q.answer] + '. ') + '</b>' + answerText(q) + (q.explain ? '<small>' + rich(q.explain) + '</small>' : '') + '</div>';
      }).join('') + '</div></section>' : '');
  }
  function printPage(ctx, s, cid) {
    var bs = prBoards(s), b = bs.filter(function (x) { return x.cid === cid; })[0] || bs[0];
    if (!b) return notFound();
    var pool = b.exam ? examSource(ctx, s).questions : b.c.quiz, key = !!lsGet('print-key', false);
    setCrumbs(crumbsFor(ctx, s, [{ label: tl('พิมพ์ / PDF') }]));
    render('<div class="u pr-bar"><section class="u-card"><label class="pr-set">' + tl('ชุด') + ' <select data-pset>' + bs.map(function (x) {
      return '<option value="' + esc(x.cid) + '"' + (x === b ? ' selected' : '') + '>' + esc(tParts(x.title).t) + ' ' + tl('({0} ข้อ)', x.total) + '</option>';
    }).join('') + '</select></label><label><input type="checkbox" data-pkey' + (key ? ' checked' : '') + '> ' + tl('ใส่เฉลยหน้าสุดท้าย') + '</label>' +
      (b.exam && b.total < pool.length ? '<button type="button" class="u-btn" data-pmix>' + tl('สุ่มชุดใหม่') + '</button>' : '') +
      '<button type="button" class="u-btn u-p" data-print>' + UI.svg('print') + tl('พิมพ์ / PDF') + '</button></section>' +
      '<p class="u-mut u-sm">' + tl('ถ้าอยากเก็บเป็นไฟล์ ให้เลือก Save as PDF หรือบันทึกเป็น PDF ในหน้าต่างพิมพ์') + '</p></div>' +
      '<div class="pr-view"><article class="pr"></article></div>');
    var paper = app.querySelector('.pr'), view = app.querySelector('.pr-view');
    function draw() { paper.innerHTML = printSheet(ctx, s, b, printPicks(b, pool).map(function (i) { return pool[i]; }), key); }
    function fit() { if (!document.contains(paper)) return window.removeEventListener('resize', fit); paper.style.zoom = 1; paper.style.zoom = Math.min(1, view.clientWidth / (paper.offsetWidth || 1)) || 1; }
    draw(); fit(); window.addEventListener('resize', fit);
    app.querySelector('[data-pset]').onchange = function () { location.replace('#/print/' + s.id + '/' + this.value); };
    app.querySelector('[data-pkey]').onchange = function () { key = this.checked; lsSet('print-key', key); draw(); };
    var mix = app.querySelector('[data-pmix]'); if (mix) mix.onclick = function () { PR_PICK = {}; draw(); UI.toast(tl('สุ่มชุดใหม่แล้ว')); };
    app.querySelector('[data-print]').onclick = function () {
      var old = document.title;
      if (typeof window.print !== 'function') return UI.toast(tl('เบราว์เซอร์นี้พิมพ์ไม่ได้ ลองเปิดใน Chrome หรือ Safari'));
      document.title = [s.name].concat(tParts(b.title).t === s.name ? [] : tParts(b.title).t, lvName(ctx)).join(' ').replace(/[\\/:*?"<>|]+/g, ' '); // เบราว์เซอร์ใช้เป็นชื่อไฟล์ PDF
      function back() { document.title = old; window.removeEventListener('afterprint', back); }
      window.addEventListener('afterprint', back);
      window.print();
    };
  }

  /* ---------- Score Board ---------- */
  function railBtn(href, on, color, icon, name, extra) {
    return '<a class="u-row" href="' + href + '"' + (on ? ' aria-current="true"' : '') + color + '>' + icon + '<span class="u-t">' + esc(name) + '</span>' + (extra || '') + '</a>';
  }
  function bdOf(id) { var g = window.Games && window.Games[id]; return g && g.board; } // { note, sizes: [[ค่า, หัวตาราง, คำเสริม, ชุด]], cell(แถว), say(แถว) } เกมที่มีหลายชุด (words) มี load(ค่าจาก JSON) groups: [[กลุ่ม, [{id,name}]]] last() ด้วย
  var BSET = {}; // ชุดที่เลือกดูบน Score Board ของแต่ละเกม
  function boardSets(gm, rows, gid) { // ช่องเลือกชุด + ตารางของชุดนั้น
    var bd = bdOf(gm.id), has = {}; if (!bd.groups) return '<div class="u-g2">';
    rows.forEach(function (x) { if (x.game === gm.id && x.gid === gid) bd.sizes.forEach(function (m) { if (m[0] === x.size) has[m[3]] = 1; }); });
    var all = bd.groups.reduce(function (a, g) { return a.concat(g[1]); }, []), hot = all.filter(function (o) { return has[o.id]; }), on = BSET[gm.id] || (BSET[gm.id] = bd.last() || (hot[0] || all[0]).id);
    function opts(l, sel) { return l.map(function (o) { return '<option value="' + esc(o.id) + '"' + (sel && o.id === on ? ' selected' : '') + '>' + esc(o.name) + '</option>'; }).join(''); }
    return '<label class="u-fld u-bset">' + tl('ชุดคำ') + '<select class="u-in" data-bset>' + (hot.length ? '<optgroup label="' + tl('มีคนเล่นแล้ว') + '">' + opts(hot, true) + '</optgroup>' : '') +
      bd.groups.map(function (g) { return '<optgroup label="' + esc(g[0]) + '">' + opts(g[1], !has[on]) + '</optgroup>'; }).join('') + '</select></label><div class="u-g2">';
  }
  // Score Board ของบทเรียน (ของเกมอยู่ที่ gameBoardPage ในหมวดเกม)
  function boardPage(ctx, sid) {
    setCrumbs([]);
    if (!app.querySelector('.u-split')) loading();
    var hash = location.hash;
    Promise.all([sheetRows(ctx), getNames()]).then(function (r) {
      if (location.hash !== hash) return;
      var T = prTable(ctx, r[0]), N = r[1], s = T.subs.filter(function (x) { return x.id === sid; })[0];
      function draw(keep) {
        page('<div class="u-pg"><div class="u-hd"><h1>Score Board <span>' + esc(lvName(ctx)) + ' ' + tl('ปีการศึกษา {0}', yr(ctx.y)) + '</span></h1><small>' + tl('ผ่าน = ได้ 70% ขึ้นไป 🏆 = ผ่านครบทุกชุด') + '</small></div>' +
          '<div class="u-split"><nav class="u-rail u-card" aria-label="' + tl('เลือก Score Board') + '">' + railBtn('#/board', !s, UI.PRI, '<span class="u-ic">' + UI.svg('star') + '</span>', tl('รวมทุกวิชา')) +
          T.subs.map(function (x) { return railBtn('#/board/' + x.id, x === s, UI.sty(x.color), sic(x), x.name); }).join('') + '</nav>' +
          (!s ? '<section class="u-card">' + overallHtml(T, N) + '</section>' :
            '<div class="u-g2">' + T.boards.filter(function (b) { return b.s === s; }).map(function (b) {
              return boardCard(b.id, '<h2>' + esc(tParts(b.title).t) + '</h2><small class="u-nw">' + tl('{0} ข้อ', b.total) + '</small>', b.list, N, T.champ, function (ks) {
                return '<td class="u-r"><b>' + ks[0].score + '/' + ks[0].total + '</b></td><td class="u-r">' + st(ks[0]) + '</td>';
              }, UI.sty(s.color));
            }).join('') + '</div>') + '</div></div>', keep);
        wireOpen(function () { draw(true); });
      }
      draw(!!app.querySelector('.u-split'));
    }).catch(failed);
  }
  // Score Board ของเกม แยกตามหมวดเดียวกับหน้าเกม ไม่ระบุเกม = เกมแรกของหมวดที่เลือกอยู่
  function gameBoardPage(ctx, id) {
    var cs = gameCats(function (g) { return bdOf(g.id); }), all = cs.reduce(function (a, x) { return a.concat(x.games); }, []);
    var gm = all.filter(function (g) { return g.id === id; })[0] || all.filter(function (g) { return g.cat === GCAT; })[0] || all[0];
    setCrumbs([{ label: tl('เกม'), href: '#/games' }, { label: tl('Score Board เกม') }]);
    if (!gm) return page('<div class="u-pg"><p class="u-note">' + tl('ยังไม่มีเกมที่มี Score Board') + '</p></div>');
    if (!app.querySelector('.u-split')) loading();
    var hash = location.hash, bd = bdOf(gm.id);
    Promise.all([gameRows(), getNames(), bd.load ? cfgOf(gm.id).then(bd.load) : null]).then(function (r) {
      if (location.hash !== hash) return;
      function draw(keep) {
        page('<div class="u-pg"><div class="u-hd"><h1>' + tl('Score Board เกม{0}', esc(nm(gm))) + ' <span>' + esc(nm(ctx.g)) + ' ' + tl('ปีการศึกษา {0}', yr(ctx.y)) + '</span></h1><small>' + bd.note + '</small></div>' +
          '<div class="u-split"><nav class="u-rail u-card" aria-label="' + tl('เลือกเกม') + '">' + cs.map(function (x) {
            return '<p class="u-rg">' + esc(nm(x.c)) + '</p>' + x.games.map(function (g) { return railBtn('#/games/board/' + g.id, g === gm, UI.sty(x.c.color), UI.icon(g.icon), nm(g)); }).join('');
          }).join('') + '</nav><div>' + boardSets(gm, r[0], ctx.g.id) + bd.sizes.filter(function (m) { return !m[3] || m[3] === BSET[gm.id]; }).map(function (m) { return gameCard(gm.id, bdSize(gm.id, m, ctx.g.id), r[0], ctx.g.id, r[1]); }).join('') + '</div></div></div></div>', keep);
        wireOpen(function () { draw(true); });
        var bs = app.querySelector('[data-bset]'); if (bs) bs.onchange = function () { BSET[gm.id] = bs.value; draw(true); var n = app.querySelector('[data-bset]'); if (n) n.focus({ preventScroll: true }); };
      }
      draw(!!app.querySelector('.u-split'));
    }).catch(failed);
  }
  function wireOpen(redraw, root) {
    (root || app).querySelectorAll('[data-open]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-open'); OPEN[id] = !OPEN[id]; redraw();
        (root || app).querySelectorAll('[data-open]').forEach(function (x) { if (x.getAttribute('data-open') === id) x.focus({ preventScroll: true }); });
      };
    });
  }

  /* ---------- สถิติเกม: เก็บค่าที่ดีที่สุดแยกจากคะแนนวิชา ไม่นับถ้วย ----------
     v = ค่าหลัก (น้อย = ดี: จับคู่ภาพ = เปิดกี่ครั้ง, หาเลข = วินาที, เรียงลำดับ = ตรวจกี่ครั้ง) t = วินาที ใช้ตัดสินเมื่อ v เท่ากัน (สถิติเก่าไม่มี t = อยู่หลังคนที่มี) */
  var GR = null, SENT = {}, HELLO = null;
  function gmKey() { return 'gm:' + String(kid()).toLowerCase() + ':' + acadYear(); }
  function cmpG(a, b) { return a.v - b.v || (a.t || 1e9) - (b.t || 1e9); }
  function serverV() { return HELLO || (HELLO = api('hello').then(function (r) { return Number(r && r.v) || 0; }).catch(function () { HELLO = null; return 0; })); } // รุ่นของ Apps Script ที่ Deploy อยู่
  function onSheet(game, sv) { return sv >= ({ match: 3, hunt: 4, sort: 5, shop: 6, detect: 6, chef: 6, solid: 6, matra: 6, words: 6 }[game] || 7); }
  function sendGame(game, size, o) {
    var k = [kid(), game, size, o.v, o.t].join(':'); if (SENT[k]) return;
    SENT[k] = 1; postSheet({ type: 'game', kid: me.nick, pin: me.h, game: game, size: size, value: o.v, secs: o.t || '' });
  }
  function myGames() { // ในเครื่องเก็บ { เกม: { ขนาด: [v, t] } } แบบเก่าเก็บเป็นเลข v อย่างเดียว
    var o = lsGet(gmKey(), {}), out = [];
    Object.keys(o).forEach(function (g) { Object.keys(o[g] || {}).forEach(function (n) { var x = [].concat(o[g][n]); if (x[0] > 0) out.push({ game: g, size: Number(n), v: x[0], t: x[1] || 0 }); }); });
    return out;
  }
  // แถวของทุกคน (จากชีต) รวมกับสถิติของฉันในเครื่อง ถ้าในเครื่องดีกว่า = ส่งขึ้นชีตอีกครั้ง
  function gameRows() {
    var p = !me || !(me.v >= 3) ? Promise.resolve([[], 0]) : Promise.all([GR && Date.now() - GR.at < 60000 ? GR.rows :
      api('gameScores', { year: acadYear() }).then(function (r) { r = Array.isArray(r) ? r : []; GR = { at: Date.now(), rows: r }; return r; }).catch(function () { return GR ? GR.rows : null; }), serverV()]);
    return p.then(function (a) {
      var net = a[0], sv = a[1], rows = (net || []).map(function (x) { return { game: String(x.game), kid: String(x.kid), size: Number(x.size), v: Number(x.v), t: Number(x.t) || 0, gid: x.gid }; });
      rows.sv = net ? sv : 0;
      if (isAdmin() || !me) return rows;
      myGames().forEach(function (m) {
        var h = mineIn(rows, m.game, m.size);
        if (h && cmpG(h, m) <= 0) return;
        var send = net && onSheet(m.game, sv) && (!h || sv >= 4 || m.v < h.v);
        if (h) { h.v = m.v; h.t = m.t; } else rows.push({ game: m.game, kid: me.nick, size: m.size, v: m.v, t: m.t, gid: me.grade });
        if (send) sendGame(m.game, m.size, m);
      });
      return rows;
    });
  }
  function mineIn(rows, game, size) { var low = me.nick.toLowerCase(); return rows.filter(function (x) { return x.game === game && x.size === size && x.kid.toLowerCase() === low; })[0]; }
  function gameList(rows, game, size, gid) {
    var l = rows.filter(function (x) { return x.game === game && x.size === size && x.gid === gid; }).sort(cmpG);
    prRank(l, function (x) { return x.v + ':' + (x.t || 0); });
    return l;
  }
  function gameCard(game, m, rows, gid, N) {
    return boardCard(game + m[0], '<h2>' + esc(m[1]) + '</h2><small class="u-nw">' + esc(m[2]) + '</small>', gameList(rows, game, m[0], gid), N, null, function (ks) { return bdOf(game).cell(ks[0]); }, UI.PRI);
  }
  // "boards" ใน catalog.json: ชั้นที่โจทย์เป็นคนละชุดกับชั้นอื่น เก็บสถิติแยกขนาด (ขนาดเดิม + เลขนี้) ไม่ปนกับสถิติเก่าของชุดเดิม
  function bdOff(id, gid) { var g = (CAT.games || []).filter(function (x) { return x.id === id; })[0]; return (g && g.boards && g.boards[gid]) || 0; }
  function bdSize(id, m, gid) { return [m[0] + bdOff(id, gid)].concat(m.slice(1)); }
  // หน้าต่างจบเกมมีปุ่ม "ดู Score Board" ซึ่งพากลับหน้าเลือกระดับ ผู้มาเยือนไม่มี Score Board จึงเห็นเป็น "เลือก Level"
  var dlg0 = UI.dlg; UI.dlg = function (h, must) { return dlg0(me ? h : h.replace('>ดู Score Board<', '>เลือก Level<'), must); };
  function gameGrade() { if (!me) return Promise.resolve(guest.grade); return me.grade && !isAdmin() ? Promise.resolve(me.grade) : examsFile().then(function (ex) { return level(ex).g; }); }
  function gameEnv(id) {
    var hash = '#/game/' + id, first = true; // เพิ่งเปิดเกม = เริ่มที่บนสุดเสมอ
    var base = { esc: esc, speak: speak, who: kid(),
      render: function (h, keep) { page(h, keep && !first); first = false; },
      alive: function () { return location.hash === hash; } };
    if (!me) { // ผู้มาเยือน: เห็นผลตอนจบเกม แต่ไม่มีอะไรถูกบันทึกและไม่มี Score Board
      base.free = true; base.mine = function () { return null; };
      base.sync = function () { return Promise.resolve([]); }; base.best = function () { return Promise.resolve(''); };
      base.top = function () { return Promise.resolve({ name: '', rows: [] }); };
      base.board = function (size, el) { if (!el) return; var h = el.previousElementSibling; el.hidden = true; if (h && h.tagName === 'H2') h.hidden = true; };
      return base;
    }
    var full = {
      sync: gameRows,
      mine: function (size) { // สถิติของฉัน (ในเครื่อง หรือจากชีตที่โหลดแล้ว อันที่ดีกว่า) ยังไม่เคยเล่น = null
        if (!me || isAdmin()) return null; size += bdOff(id, me.grade);
        var x = [].concat((lsGet(gmKey(), {})[id] || {})[size] || []), a = x[0] > 0 ? { v: x[0], t: x[1] || 0 } : null, low = me.nick.toLowerCase(),
          n = ((GR && GR.rows) || []).filter(function (r) { return Number(r.size) === size && r.game === id && String(r.kid).toLowerCase() === low; })[0];
        n = n && { v: Number(n.v), t: Number(n.t) || 0 };
        return n && (!a || cmpG(n, a) < 0) ? n : a;
      },
      board: function (size, el) {
        Promise.all([gameRows(), getNames(), gameGrade()]).then(function (r) {
          var m = bdOf(id).sizes.filter(function (x) { return x[0] === size; })[0];
          (function draw() { if (!document.contains(el)) return; el.innerHTML = gameCard(id, bdSize(id, m, r[2]), r[0], r[2], r[1]); wireOpen(draw, el); })();
        });
      },
      top: function (size) { // อันดับของชั้นเรียนนี้ ให้เกมที่วาดกระดานเอง
        return Promise.all([gameRows(), gameGrade()]).then(function (r) {
          var low = me.nick.toLowerCase();
          return { name: gradeOf(r[1]).name, rows: gameList(r[0], id, size + bdOff(id, r[1]), r[1]).map(function (x) { return { rank: x.rank, nick: x.kid, v: x.v, t: x.t, me: x.kid.toLowerCase() === low }; }) };
        });
      },
      best: function (size, v, t) {
        if (isAdmin()) return Promise.resolve('Admin ไม่บันทึกคะแนน');
        var now = { v: v, t: t || 0 }, say = bdOf(id).say; size += bdOff(id, me.grade);
        return gameRows().then(function (rows) {
          var h = mineIn(rows, id, size), old = h && { v: h.v, t: h.t }, win = !old || cmpG(now, old) < 0;
          if (win) {
            var o = lsGet(gmKey(), {}); o[id] = o[id] || {}; o[id][size] = t ? [v, t] : [v]; lsSet(gmKey(), o);
            if (onSheet(id, rows.sv)) sendGame(id, size, now);
            if (h) { h.v = v; h.t = now.t; h.gid = me.grade; } else rows.push({ game: id, kid: me.nick, size: size, v: v, t: now.t, gid: me.grade });
          }
          var r = mineIn(gameList(rows, id, size, me.grade), id, size);
          return (!old ? 'บันทึกสถิติแล้ว' : win ? 'สถิติใหม่! ครั้งก่อน' + say(old) : 'ครั้งที่ดีที่สุดของฉัน: ' + say(old)) + (r && onSheet(id, rows.sv) ? ' อันดับ ' + r.rank + ' ของ ' + gradeOf(me.grade).name : '');
        });
      } };
    for (var k in full) base[k] = full[k];
    return base;
  }

  /* ---------- ทบทวนข้อที่เคยทำผิด (VIP) ---------- */
  function weakPage(ctx) {
    setCrumbs([]);
    loading(tl('กำลังรวบรวมข้อที่เคยผิด…'));
    var hash = location.hash, subs = prSubjects(ctx);
    Promise.all(subs.map(function (s) { return weakPool(ctx, s); })).then(function (pools) {
      if (location.hash !== hash) return;
      page('<div class="u-pg"><h1>' + tl('ข้อที่เคยทำผิด') + '</h1><section class="u-card">' + subs.map(function (s, i) {
        var pool = pools[i], n = pool.reduce(function (a, b) { return a + b.qi.length; }, 0), chs = pool.filter(function (b) { return b.qi.length; }).length;
        return n ? '<a class="u-row" href="#/weak/' + s.id + '"' + UI.sty(s.color) + '>' + sic(s) + '<span class="u-t">' + esc(s.name) + '<small>' + tl('จาก {0} ชุด', chs) + '</small></span><span class="u-n"><b>' + tl('{0} ข้อ', n) + '</b></span>' + UI.svg('go') + '</a>' :
          '<div class="u-row"' + UI.sty(s.color) + '>' + sic(s) + '<span class="u-t">' + esc(s.name) + '</span><span class="u-n u-mut">' + (pool.length ? tl('ไม่มีข้อผิด') : tl('ยังไม่ได้ทำชุดไหนครบ')) + '</span></div>';
      }).join('') + '</section><p class="u-mut u-sm">' + esc(tl(WEAK_NOTE)) + '</p></div>');
    }).catch(failed);
  }
  function weakGo(ctx, s) {
    var hash = location.hash;
    loading(tl('กำลังรวบรวมข้อที่เคยผิด…'));
    weakPool(ctx, s).then(function (pool) {
      if (location.hash !== hash) return;
      if (!pool.some(function (b) { return b.qi.length; })) {
        setCrumbs(crumbsFor(ctx, null, [{ label: tl('ทบทวนข้อที่เคยทำผิด'), href: '#/weak' }, { label: s.name }]));
        return render('<div class="qintro"><h2>' + tl('ยังไม่มีข้อที่เคยผิดใน {0}', esc(s.name)) + '</h2><p class="sub">' + esc(tl(WEAK_NOTE)) + '</p><a class="btn" href="#/weak">' + tl('กลับ') + '</a></div>');
      }
      startQuiz(weakSource(ctx, s, pool));
    });
  }

  /* ---------- ทบทวนบทเรียน (VIP) ---------- */
  function lessonChapters(s) { return (s.chapters || []).filter(function (c) { return !c.level2; }); }
  function hasLessons(s) { return lessonChapters(s).length > 0 || (s.slides || []).length > 0; }
  function lessonsPage(ctx, sid) {
    setCrumbs([]);
    var subs = orderedSubjects(ctx).filter(hasLessons), s = subs.filter(function (x) { return x.id === sid; })[0] || subs[0], y = yearOf(ctx), was = !!app.querySelector('.u-split');
    var h = '<h1>' + tl('ทบทวนบทเรียน') + (y ? ' <span>' + tl('(ตามเนื้อหาสอบประจำปีการศึกษา {0})', yr(y)) + '</span>' : '') + '</h1>';
    if (!s) return page('<div class="u-pg">' + h + '<p class="u-note">' + tl('ช่วงนี้ยังไม่มีบทเรียน') + '</p></div>');
    var base = '#/lessons/' + s.id, chs = lessonChapters(s);
    var more = (s.tools || []).map(function (t) { return '<a class="u-btn" href="' + esc(t.href) + '">' + esc(t.name) + '</a>'; }).join('') + (s.links || []).map(function (l) { return '<a class="u-btn" href="' + esc(l.href) + '">' + esc(l.label) + '</a>'; }).join('');
    page('<div class="u-pg">' + h + '<div class="u-split"><nav class="u-rail u-card" aria-label="' + tl('เลือกวิชา') + '">' + subs.map(function (x) {
      return railBtn('#/lessons/' + x.id, x === s, UI.sty(x.color), sic(x), x.name, '<span class="u-n u-mut">' + tl('{0} บท', lessonChapters(x).length) + '</span>');
    }).join('') + '</nav><div class="u-pg"><section class="u-card"><header class="u-sj"' + UI.sty(s.color) + '><h2>' + esc(s.name) + ' <small>' + tl('{0} บท', chs.length) + '</small></h2>' +
      ((s.slides || []).length ? '<a class="u-btn" href="' + base + '/slides">' + UI.svg('play') + tl('สไลด์ {0} ชุด', s.slides.length) + '</a>' : '') + '</header>' +
      chs.map(function (c) {
        var sc = getScore(ctx.g.id, ctx.p.id, s.id + '/' + c.id), p = tParts(c.title, c.topics), sub = p.d.join(' • ');
        return '<a class="u-row" href="' + base + '/c/' + c.id + '"' + UI.sty(s.color) + '><span class="u-t u-one">' + esc(p.t) + (sub ? '<small title="' + esc(sub) + '">' + esc(sub) + '</small>' : '') + '</span>' +
          ((c.quiz || []).length ? '<span class="u-n">' + (sc ? '<small>' + tl('ดีที่สุด') + '</small> <b>' + sc.best + '/' + sc.total + '</b>' : '<small>' + tl('ยังไม่ได้ฝึก') + '</small>') + '</span>' : '') + UI.svg('go') + '</a>';
      }).join('') + '</section>' + (s.notice ? '<p class="u-note">' + rich(LANG.pick(s, 'notice')) + '</p>' : '') +
      '<div class="u-bs">' + (prBoards(s).length ? '<a class="u-btn" href="#/s/' + s.id + '">' + tl('ทำแบบฝึกหัดวิชานี้') + '</a>' : '') + more + '</div></div></div></div>', was);
  }
  function lessonSlidesPage(ctx, s) {
    setCrumbs(crumbsFor(ctx, null, [{ label: tl('ทบทวนบทเรียน'), href: '#/lessons' }, { label: s.name, href: '#/lessons/' + s.id }, { label: tl('สไลด์') }]));
    render('<h1>' + tl('สไลด์ {0}', esc(s.name)) + '</h1>' + slidesHtml(s) + '<div class="actions"><a class="btn alt" href="#/lessons/' + s.id + '">' + tl('รายชื่อบท') + '</a></div>');
    bindSlides(s);
  }

  /* ---------- เกม (นักเรียนทุกคนเข้าได้ เว้นเกมที่ใส่ "vip": true ใน catalog.json) ---------- */
  function gamesList() { return (CAT.games || []).filter(function (g) { return !g.vip || isVip(); }); }
  // หมวดเกมจาก catalog.json (gameCats) เรียงตามไฟล์ เอาเฉพาะหมวดที่มีเกมให้เด็กคนนี้เห็น
  function gameCats(ok) {
    var l = gamesList().filter(ok || Boolean);
    return (CAT.gameCats || []).map(function (c) { return { c: c, games: leadFirst(l.filter(function (g) { return g.cat === c.id; }), c.lead) }; }).filter(function (x) { return x.games.length; });
  }
  // gameCats[].lead = เกมที่อยู่หัวหมวดตามลำดับนี้เสมอทุกชั้น (ไปท์ 23 ธ.ค.: คิดเลขเริ่มที่ + - × ÷) ที่เหลือคงลำดับเดิม
  function leadFirst(l, lead) {
    lead = lead || [];
    return lead.map(function (id) { return l.filter(function (g) { return g.id === id; })[0]; }).filter(Boolean).concat(l.filter(function (g) { return lead.indexOf(g.id) < 0; }));
  }
  var GCAT = ''; // หมวดที่เลือกไว้ ว่าง = ทั้งหมด เล่นเกมแล้วกลับมายังอยู่หมวดเดิม
  // เรียงในหมวด (ต่อจาก lead): ชั้นของเด็กก่อน แล้วชั้นที่ผ่านมา (ใกล้ก่อน) เกมชั้นโตกว่าอยู่ท้าย เกมไม่ระบุชั้น = ตรงทุกชั้น
  function byGrade(l, gid) {
    var ord = (CAT.grades || []).map(function (g) { return g.id; }), me0 = ord.indexOf(gid);
    if (me0 < 0) return l;
    function k(g) { var i = g.grade ? ord.indexOf(g.grade) : me0; return i <= me0 ? me0 - i : ord.length + i - me0; }
    return l.map(function (g, i) { return [k(g), i, g]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
  }
  // การ์ดใหญ่: รูปจาก "pic" ใน catalog.json ไม่มีรูปหรือโหลดไม่ได้ = ไอคอนใหญ่บนพื้นสีหมวด
  function gameCardBig(g, c) {
    return '<a class="u-gk" href="' + esc(g.href) + '"' + UI.sty(c.color) + '><span class="u-gp">' + UI.icon(g.icon || 'pad') + (g.pic ? '<img src="' + esc(g.pic) + '" alt="" width="320" height="200" loading="lazy" decoding="async">' : '') +
      '</span><span class="u-gn"><b>' + esc(nm(g)) + '</b>' + (g.en ? '<span class="u-rn">' + esc(nm2(g)) + '</span>' : '') +
      (g.benefit || g.desc ? '<small>' + esc(LANG.pick(g, 'benefit') || g.desc) + '</small>' : '') + (g.grade ? '<span class="u-gt">' + tl('{0} ขึ้นไป', esc(nm(gradeOf(g.grade)))) + '</span>' : '') + '</span></a>';
  }
  function gameRow(g, c) {
    return '<a class="u-row" href="' + esc(g.href) + '"' + UI.sty(c.color) + '>' + UI.icon(g.icon || 'pad') + '<span class="u-t">' + esc(nm(g)) + (g.en ? ' <span class="u-rn">' + esc(nm2(g)) + '</span>' : '') +
      (g.benefit || g.desc ? '<small>' + esc(LANG.pick(g, 'benefit') || g.desc) + '</small>' : '') + '</span>' + (g.grade ? '<span class="u-st u-gl">' + tl('{0} <span>ขึ้นไป</span>', esc(nm(gradeOf(g.grade)))) + '</span>' : '') + '</a>';
  }
  var GVIEW = 'acp:gview'; // มุมมองหน้าเกม จำไว้ในเครื่อง: 'list' = รายการ นอกนั้น = การ์ดใหญ่
  function gamesPage() {
    var hash = location.hash;
    setCrumbs([]); loading();
    return gameGrade().then(function (gid) { if (location.hash === hash) drawGames(gid); });
  }
  function drawGames(gid, keep) {
    var cs = gameCats(), list = lsGet(GVIEW, '') === 'list'; if (!cs.some(function (x) { return x.c.id === GCAT; })) GCAT = '';
    function chip(id, name, icon, sty) { return '<button type="button" class="u-chip" data-gc="' + esc(id) + '" aria-pressed="' + (id === GCAT) + '"' + sty + '>' + UI.svg(icon) + esc(name) + '</button>'; }
    function vw(v, name, icon) { return '<button type="button" data-gv="' + v + '" aria-pressed="' + ((v === 'list') === list) + '">' + UI.svg(icon) + name + '</button>'; }
    page('<div class="u-pg"><div class="u-hd u-gh"><h1 class="u-ih">' + UI.svg('pad') + tl('เกม') + '</h1><div class="u-bs"><span class="u-vw" role="group" aria-label="' + tl('แบบที่แสดงเกม') + '">' + vw('card', tl('รูปใหญ่'), 'grid') + vw('list', tl('รายการ'), 'list') + '</span>' +
      (me ? '<a class="u-btn" href="#/games/board">' + UI.svg('star') + tl('Score Board เกม') + '</a>' : '<a class="u-btn" href="#/login">' + tl('หน้าเข้าสู่ระบบ') + '</a>') + '</div></div>' +
      '<div class="u-chips u-gc" role="group" aria-label="' + tl('หมวดเกม') + '">' + chip('', tl('ทั้งหมด'), 'pad', UI.PRI) + cs.map(function (x) { return chip(x.c.id, nm(x.c), x.c.icon, UI.sty(x.c.color)); }).join('') + '</div>' +
      (GCAT ? '' : recGames(cs, list)) + cs.filter(function (x) { return !GCAT || x.c.id === GCAT; }).map(function (x) {
        return (GCAT ? '' : '<h2>' + esc(nm(x.c)) + '</h2>') + '<div class="' + (list ? 'u-g3' : 'u-gv') + '">' + leadFirst(byGrade(x.games, gid), x.c.lead).map(function (g) { return (list ? gameRow : gameCardBig)(g, x.c); }).join('') + '</div>';
      }).join('') + '</div>', keep);
    app.querySelectorAll('.u-gp img').forEach(function (i) { i.onerror = function () { i.remove(); }; });
    app.querySelectorAll('[data-gc]').forEach(function (b) {
      b.onclick = function () { GCAT = b.getAttribute('data-gc'); drawGames(gid, true); app.querySelector('[data-gc="' + GCAT + '"]').focus({ preventScroll: true }); };
    });
    app.querySelectorAll('[data-gv]').forEach(function (b) {
      b.onclick = function () { var v = b.getAttribute('data-gv'); lsSet(GVIEW, v); drawGames(gid, true); app.querySelector('[data-gv="' + v + '"]').focus({ preventScroll: true }); };
    });
  }
  function recGames(cs, list) { // เกมแนะนำ ("rec": true ใน catalog.json) อยู่บนสุดของหน้าเกม และยังอยู่ในหมวดของตัวเองด้วย
    var h = cs.map(function (x) { return x.games.filter(function (g) { return g.rec; }).map(function (g) { return (list ? gameRow : gameCardBig)(g, x.c); }).join(''); }).join('');
    return h && '<h2 class="u-rec">' + UI.svg('star') + tl('เกมแนะนำ') + '</h2><div class="' + (list ? 'u-g3' : 'u-gv') + '">' + h + '</div>';
  }
  function gameBar(id) {
    var others = gamesList().filter(function (g) { return g.href !== '#/game/' + id; });
    return '<div class="gamebar"><a class="btn alt gb-back" href="#/games" aria-label="' + tl('กลับหน้าเกม') + '">↩ <span>' + tl('กลับหน้าเกม') + '</span></a>' + (others.length ? '<details class="gb-more"><summary>' + tl('เกมอื่นๆ') + '</summary><div class="chips">' +
      others.map(function (g) { return '<a class="chip" href="' + esc(g.href) + '">' + esc(nm(g)) + '</a>'; }).join('') + '</div></details>' : '') + '</div>';
  }
  // เกมที่ตั้งค่าใน data/games/<id>.json โหลดก่อนเริ่ม (ตามชั้นของเด็ก) เกมที่ไม่มีไฟล์เริ่มได้เลย
  function gameCfg(id, go) {
    var ver = (IDX.games || {})[id], hash = location.hash;
    if (!ver) return go(null);
    loading();
    return cfgOf(id).then(function (c) { if (location.hash === hash) { clearTimeout(loadT); go(c); } });
  }
  function cfgOf(id) {
    function get(x) { return load('data/games/' + x + '.json', IDX.games[x]); } // from = ใช้เรื่องและช่วงเลขของอีกเกม
    return Promise.all([get(id).then(function (d) { return d.from ? get(d.from).then(function (b) { return Object.assign({}, b, d); }) : d; }), gameGrade()]).then(function (r) { return window.GameCfg(r[0], r[1]); });
  }
  function gameCrumbs(info, ui) { setCrumbs([{ label: tl('เกม'), href: '#/games' }, { label: nm(info) + (!ui && info.en && LANG.get() !== 'en' ? ' ' + info.en : '') }]); }
  function gamePage(id) {
    var gm = window.Games && window.Games[id], info = gamesList().filter(function (g) { return g.href === '#/game/' + id; })[0];
    if (!gm || !info) return notFound();
    delete BSET[id];
    if (!me) logVisit(info.name);
    gameCrumbs(info, gm.ui);
    if (gm.ui) return gameCfg(id, function (c) { var e = gameEnv(id); e.cfg = c; gm(app, e); });
    return gameCfg(id, function (c) { gm(app, { esc: esc, speak: speak, cfg: c, render: function (html) { renderGame(gameBar(id) + html); } }); });
  }

  /* ---------- ข้อมูลของฉัน ---------- */
  function mePage(msg) {
    setCrumbs([]);
    var adm = isAdmin();
    page('<div class="u-pg u-narrow"><h1>' + tl('ข้อมูลของฉัน') + ' <span>' + esc(me.nick) + (isVip() && !adm ? ' VIP' : '') + '</span></h1>' + (msg ? '<p class="u-note" role="status">' + esc(msg) + '</p>' : '') +
      '<section class="u-card"><form class="u-form" data-prof>' + (adm ? '' : realFields(me.real) + '<div class="u-prev"><small>' + tl('เพื่อนจะเห็นแบบนี้') + '</small><span id="pv"></span></div>' + classFields(me.grade, me.room, me.year)) + rbField(me.rb) +
      '<p class="u-err fmsg" role="alert"></p><button class="u-btn u-p u-wide" type="submit">' + tl('บันทึก') + '</button></form></section>' +
      '<section class="u-card" data-renbox hidden><header><h2>' + tl('เปลี่ยนชื่อเล่น') + '</h2></header><form class="u-form" data-ren><p class="u-mut u-sm">' + tl('คะแนนเดิมย้ายตามไปด้วย ต้องใส่รหัส 4 หลักใหม่ (ใช้รหัสเดิมก็ได้)') + '</p>' +
      '<label class="u-fld">' + tl('ชื่อใหม่') + '<input class="u-in" name="to" maxlength="12" spellcheck="false" autocomplete="off" placeholder="' + tl('A–Z 2–12 ตัว') + '"></label><p class="u-err fmsg" role="alert"></p><button class="u-btn u-p u-wide" type="submit">' + tl('ต่อไป') + '</button></form></section>' +
      '<div class="u-bs">' + (adm ? '' : '<button type="button" class="u-btn" data-renb>' + tl('เปลี่ยนชื่อเล่น') + '</button>') + '<button type="button" class="u-btn" data-out>' + tl('ออกจากระบบ') + '</button>' + (adm ? '' : '<button type="button" class="u-btn u-d" data-del>' + tl('ลบชื่อของฉัน') + '</button>') + '</div></div>');
    var f = app.querySelector('[data-prof]'), err = f.querySelector('.fmsg');
    function pv() { var n = {}, x = firstName(f.real.value); if (x && x.toLowerCase() !== me.nick.toLowerCase()) n[me.nick.toLowerCase()] = x; app.querySelector('#pv').innerHTML = nameCell(me.nick, n); }
    if (!adm) { f.real.oninput = pv; pv(); }
    f.onsubmit = function (e) {
      e.preventDefault();
      var q = { rb: f.rb.value.trim().replace(/^@+/, '') };
      if (q.rb && !RB_RE.test(q.rb)) { err.textContent = tl('ชื่อ Roblox ใช้ได้เฉพาะ A–Z ตัวเลข และ _ ยาว 3–20 ตัว'); return; }
      if (!adm) {
        q.real = realVal(f); q.grade = f.grade.value; q.room = f.room.value; q.ok = '1';
        if (!f.real.value.trim() || !q.grade || !q.room) { err.textContent = tl('ใส่ชื่อจริง ชั้น และห้องให้ครบ'); return; }
      }
      err.textContent = tl('กำลังบันทึก…');
      api('profile', withAuth(q)).then(function (r) {
        if (r.r !== 'ok') { err.textContent = tl('บันทึกไม่สำเร็จ ตรวจข้อมูลแล้วลองใหม่'); return; }
        var gChanged = r.grade !== me.grade; setMe(r); if (gChanged) lsSet(lvlKey(), null);
        topBar(); mePage(tl('บันทึกแล้ว'));
      }, function () { err.textContent = tl('เชื่อมต่อไม่ได้ ลองใหม่'); });
    };
    var ren = app.querySelector('[data-ren]'), rb = app.querySelector('[data-renb]');
    if (rb) rb.onclick = function () { var x = app.querySelector('[data-renbox]'); x.hidden = !x.hidden; if (!x.hidden) ren.to.focus(); };
    ren.onsubmit = function (e) {
      e.preventDefault();
      var to = ren.to.value.trim();
      if (!NICK_RE.test(to)) { ren.querySelector('.fmsg').textContent = tl('ชื่อต้องเป็นตัวอักษรภาษาอังกฤษ A–Z 2–12 ตัว'); return; }
      newPin(tl('รหัส 4 หลักสำหรับชื่อ {0}', to), '', '#/me', function (pin, ui) {
        pinHash(to, pin).then(function (np) {
          return api('rename', withAuth({ to: to, npin: np })).then(function (r) {
            if (r.r === 'ok') { var oldLvl = lsGet(lvlKey(), null), ft = fontGet(); setMe(r, np); lsSet(lvlKey(), oldLvl); fontSet(ft); scoreCache = {}; NAMES = GR = null; return mePage(tl('เปลี่ยนชื่อเป็น {0} แล้ว', r.nick)); }
            mePage(r.r === 'exists' ? tl('มีคนใช้ชื่อ {0} แล้ว', to) : tl('เปลี่ยนชื่อไม่สำเร็จ'));
          });
        }).catch(function () { netErr(ui); });
      });
    };
    app.querySelector('[data-out]').onclick = logout;
    var del = app.querySelector('[data-del]');
    if (del) del.onclick = function () {
      if (!confirm(tl('ลบชื่อ {0} ออกจากเว็บ? ชื่อจะหายจาก Score Board และต้องสมัครใหม่ถ้าจะใช้อีก', me.nick))) return;
      api('deleteSelf', auth()).then(function (r) { if (r.r === 'ok') logout(); else alert(tl('ลบไม่สำเร็จ')); }, function () { alert(tl('เชื่อมต่อไม่ได้')); });
    };
  }

  /* ---------- เพื่อน Roblox ---------- */
  // คัดลอกข้อความ: ใช้ clipboard ก่อน ถ้าเบราว์เซอร์ไม่ให้ใช้ execCommand ถ้ายังไม่ได้ เลือกข้อความไว้ให้กดคัดลอกเอง
  function copyText(t, el) {
    function old() {
      var a = document.createElement('textarea'), ok = false;
      a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
      document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length);
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      a.remove();
      if (!ok) try { var g = window.getSelection(), n = document.createRange(); n.selectNodeContents(el); g.removeAllRanges(); g.addRange(n); } catch (e) { /* เลือกข้อความไม่ได้ก็ยังมีคำแนะนำบนจอ */ }
      return ok;
    }
    if (!(navigator.clipboard && navigator.clipboard.writeText)) return Promise.resolve(old());
    return navigator.clipboard.writeText(t).then(function () { return true; }, old);
  }

  function robloxPage() {
    setCrumbs([]);
    loading();
    var hash = location.hash;
    api('robloxList', auth()).then(function (r) {
      if (location.hash !== hash) return;
      if (r.r !== 'ok' && r.r !== 'locked') return failed(new Error(tl('อ่านรายชื่อไม่ได้')));
      var list = (r.list || []).slice().sort(function (a, b) { return a.nick.toLowerCase() < b.nick.toLowerCase() ? -1 : 1; });
      page('<div class="u-pg" style="max-width:calc(44*var(--u));margin:auto"><div class="u-hd"><h1 class="u-ih">' + UI.RBX + tl('เพื่อน Roblox') + '</h1><small>' + tl('ชื่อของฉัน:') + ' <b>' + (me.rb ? '@' + esc(me.rb) : tl('ยังไม่ได้ใส่')) + '</b> <a href="#/me">' + tl('แก้ไข') + '</a></small></div>' +
        (r.r === 'locked' ? '<p class="u-note">' + tl('ยังเปิดรายชื่อไม่ได้ กำลังอัปเดตระบบ ลองใหม่ภายหลัง') + '</p>' : !list.length ? '<p class="u-note">' + tl('ยังไม่มีเพื่อนใส่ชื่อ Roblox') + '</p>' :
          '<section class="u-card">' + list.map(function (x) {
            return '<div class="u-row u-rb"><span class="u-t">' + esc(x.nick) + (x.real && x.real.toLowerCase() !== x.nick.toLowerCase() ? ' <span class="u-rn">(' + esc(x.real) + ')</span>' : '') + '<small>@<span data-rb>' + esc(x.rb) + '</span></small></span>' +
              '<button type="button" class="u-btn u-a u-cp" data-cp aria-label="Copy ID ' + esc(x.rb) + '">' + UI.svg('copy') + '<span>Copy ID</span></button>' +
              '<a class="u-btn u-a" target="_blank" rel="noopener noreferrer" href="https://www.roblox.com/users/profile?username=' + encodeURIComponent(x.rb) + '" aria-label="Add Friend ' + esc(x.nick) + '">' + UI.svg('add') + 'Add Friend</a></div>';
          }).join('') + '</section><p class="u-mut u-sm">' + tl('มือถือ/แท็บเล็ต: กด Copy ID แล้ววางในช่องค้นหาของแอป Roblox') + '<br>' + tl('คอมพิวเตอร์: กด Add Friend แล้วเพิ่มเพื่อนในหน้าเว็บ Roblox') + '</p>') + '</div>');
      app.querySelectorAll('[data-cp]').forEach(function (b) {
        b.onclick = function () {
          var el = b.parentNode.querySelector('[data-rb]'), t = el.textContent;
          copyText(t, el).then(function (ok) {
            app.querySelectorAll('.u-cp.u-ok').forEach(function (o) { o.classList.remove('u-ok'); o.innerHTML = UI.svg('copy') + '<span>Copy ID</span>'; });
            if (!ok) return UI.toast(tl('คัดลอกเองไม่ได้ กดค้างที่ชื่อ {0} แล้วเลือก Copy', t));
            b.classList.add('u-ok'); b.innerHTML = UI.svg('check') + '<span>Copied</span>';
            UI.toast(tl('คัดลอก {0} แล้ว วางในช่องค้นหาของแอป Roblox', t));
          });
        };
      });
    }).catch(failed);
  }

  /* ---------- Admin ----------
     ตั้ง admin คนอื่นต้องใช้ Apps Script รุ่น 9 (adminList ส่ง v มาด้วย) รุ่นเก่ากว่า: ซ่อนช่อง Admin และบอกไว้ ส่วนอื่นใช้ได้ปกติ */
  var AF = { st: 'all', g: '', r: '', q: '', s: 'room', d: 1 }; // ตัวกรองและการเรียง (s = หัวช่อง, d = 1 น้อยไปมาก / -1 มากไปน้อย) จำไว้ระหว่างที่หน้าวาดใหม่หลังแก้ข้อมูล
  function adminPage(msg) {
    setCrumbs([]);
    loading();
    var hash = location.hash;
    api('adminList', auth()).then(function (r) {
      if (location.hash !== hash) return;
      if (r.r !== 'ok') return failed(new Error(tl('อ่านรายชื่อไม่ได้')));
      var list = r.list.slice().sort(function (a, b) { return a.grade !== b.grade ? (a.grade < b.grade ? -1 : 1) : a.room - b.room || (a.nick.toLowerCase() < b.nick.toLowerCase() ? -1 : 1); }), v9 = r.v >= 9, menu = -1, ord;
      if (!v9 && AF.st === 'adm') AF.st = 'all';
      if (!v9 && AF.s === 'adm') { AF.s = 'room'; AF.d = 1; }
      function isMain(k) { return v9 ? k.main : k.nick.toLowerCase() === 'pyte'; }
      // ord = ลำดับที่แสดง เก็บเป็นเลขแถวของ list (list ไม่ขยับ ปุ่มในแถวจึงชี้คนเดิมเสมอ) · ติ๊ก VIP/Admin แล้วแถวไม่กระโดด จนกว่าจะกดหัวช่องหรือตัวกรอง
      function sort() {
        var key = { nick: function (k) { return k.nick.toLowerCase(); }, room: function (k) { return k.grade ? k.grade + '/' + (100 + Number(k.room)) : ''; }, vip: function (k) { return k.vip && !isMain(k) ? 1 : 0; }, adm: function (k) { return k.admin ? 1 : 0; } }[AF.s];
        ord = list.map(function (k, i) { return i; }).sort(function (a, b) { var x = key(list[a]), y = key(list[b]); return x === y ? a - b : (x < y ? -1 : 1) * AF.d; });
      }
      function th(id, text) { return '<th data-th="' + id + '"><button type="button" class="u-so" data-s="' + id + '">' + text + '</button></th>'; }
      page('<div class="u-pg"><div class="u-hd"><h1>Admin <span data-n></span></h1><div class="u-chips">' + [['all', tl('ทั้งหมด')], ['vip', 'VIP']].concat(v9 ? [['adm', 'Admin']] : [], [['nopin', tl('ไม่มีรหัส')], ['nocls', tl('ยังไม่ยืนยันชั้น')]]).map(function (x) { return '<button type="button" class="u-chip" data-f="' + x[0] + '">' + x[1] + '</button>'; }).join('') +
        '</div></div><div class="u-af"><select class="u-in" data-g aria-label="' + tl('ชั้น') + '"><option value="">' + tl('ทุกชั้น') + '</option>' + (CAT.grades || []).map(function (g) { return '<option value="' + esc(g.id) + '">' + esc(nm(g)) + '</option>'; }).join('') + '</select>' +
        '<select class="u-in" data-r aria-label="' + tl('ห้อง') + '"><option value="">' + tl('ทุกห้อง') + '</option>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<option value="' + n + '">' + tl('ห้อง {0}', n) + '</option>'; }).join('') + '</select>' +
        '<input class="u-in" data-q placeholder="' + tl('ค้นหาชื่อ') + '" aria-label="' + tl('ค้นหาชื่อ') + '"></div>' + (v9 ? '' : '<p class="u-note">' + tl('ตั้ง Admin คนอื่นได้หลังวาง Apps Script รุ่น 9') + '</p>') + (msg ? '<p class="u-note" role="status">' + esc(msg) + '</p>' : '') +
        '<section class="u-card" style="overflow:visible"><table class="u-adm"><thead><tr>' + th('nick', tl('ชื่อ')) + th('room', tl('ห้อง')) + th('vip', 'VIP') + (v9 ? th('adm', 'Admin') : '') + '<th></th></tr></thead><tbody></tbody></table></section></div>');
      var tb = app.querySelector('tbody'), q = app.querySelector('[data-q]'), sg = app.querySelector('[data-g]'), sr = app.querySelector('[data-r]');
      q.value = AF.q; sg.value = AF.g; sr.value = AF.r;
      function draw() {
        var v = AF.q.trim().toLowerCase(), F = AF.st, n = 0;
        app.querySelectorAll('[data-f]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === F); });
        app.querySelectorAll('[data-th]').forEach(function (h) { h.setAttribute('aria-sort', h.getAttribute('data-th') !== AF.s ? 'none' : AF.d > 0 ? 'ascending' : 'descending'); });
        tb.innerHTML = ord.map(function (i) {
          var k = list[i], main = isMain(k), lock = main || k.admin && !r.main; // admin คนอื่นล้างรหัสหรือลบ admin ด้วยกันไม่ได้
          if (F === 'vip' && !k.vip || F === 'adm' && !k.admin || F === 'nopin' && k.hasPin || F === 'nocls' && (k.grade || main) || AF.g && k.grade !== AF.g || AF.r && Number(k.room) !== Number(AF.r) || v && (k.nick + ' ' + k.real).toLowerCase().indexOf(v) < 0) return '';
          n++;
          return '<tr><td><span class="u-k"><b>' + esc(k.nick) + '</b><small>' + esc(k.real) + (k.rb ? ' @' + esc(k.rb) : '') + '</small></span>' + (k.hasPin ? '' : '<span class="u-st">' + tl('ไม่มีรหัส') + '</span>') + '</td><td class="u-nw">' + (k.grade ? esc(classText(k.grade, k.room)) : '<small>' + tl('ยังไม่ยืนยัน') + '</small>') + '</td>' +
            '<td>' + (main ? '' : '<input type="checkbox" data-vip="' + i + '"' + (k.vip ? ' checked' : '') + ' aria-label="VIP ' + esc(k.nick) + '">') + '</td>' +
            (v9 ? '<td><input type="checkbox" data-adm="' + i + '"' + (k.admin ? ' checked' : '') + (main || !r.main || !k.hasPin && !k.admin ? ' disabled' : '') + ' aria-label="Admin ' + esc(k.nick) + '"></td>' : '') + '<td class="u-r">' +
            (main ? '' : '<button type="button" class="u-dots" data-menu="' + i + '" aria-label="' + tl('จัดการ {0}', esc(k.nick)) + '" aria-expanded="' + (menu === i) + '">' + UI.svg('dots') + '</button>' +
              (menu === i ? '<div class="u-menu"><button type="button" data-act="cls">' + tl('แก้ชั้น/ห้อง') + '</button>' + (k.hasPin && !lock ? '<button type="button" data-act="pin">' + tl('ล้างรหัส') + '</button>' : '') + (lock ? '' : '<button type="button" data-act="del" style="color:var(--bad)">' + tl('ลบ') + '</button>') + '</div>' : '')) + '</td></tr>';
        }).join('') || '<tr><td colspan="5">' + tl('ไม่พบคนที่ตรงกับตัวกรอง') + ' <button type="button" class="u-btn" data-clr>' + tl('ล้างตัวกรอง') + '</button></td></tr>';
        app.querySelector('[data-n]').textContent = n === list.length ? tl('{0} คน', n) : tl('{0} จาก {1} คน', n, list.length);
      }
      function act(a, k, extra, ok) {
        var p = withAuth({ who: k.nick }); for (var x in extra) p[x] = extra[x];
        return api(a, p).then(function (res) { if (res.r !== 'ok') throw new Error(res.r); if (ok) adminPage(ok); return true; }).catch(function (e) { alert(tl('ไม่สำเร็จ:') + ' ' + e.message); adminPage(); });
      }
      sort(); draw();
      q.oninput = sg.onchange = sr.onchange = function () { AF.q = q.value; AF.g = sg.value; AF.r = sr.value; menu = -1; sort(); draw(); };
      app.firstElementChild.addEventListener('click', function (e) {
        var b = e.target.closest('button'), k;
        if (!b || !b.closest('.u-pg')) { if (menu >= 0 && !e.target.closest('input')) { menu = -1; draw(); } return; }
        if (b.hasAttribute('data-f')) { AF.st = b.getAttribute('data-f'); menu = -1; sort(); return draw(); }
        if (b.hasAttribute('data-s')) { var s = b.getAttribute('data-s'); AF.d = AF.s === s ? -AF.d : s === 'vip' || s === 'adm' ? -1 : 1; AF.s = s; menu = -1; sort(); return draw(); } // VIP/Admin กดครั้งแรก = คนที่ติ๊กไว้ขึ้นก่อน
        if (b.hasAttribute('data-clr')) { AF.st = 'all'; AF.g = AF.r = AF.q = ''; q.value = sg.value = sr.value = ''; menu = -1; sort(); return draw(); }
        if (b.hasAttribute('data-menu')) { var i = +b.getAttribute('data-menu'); menu = menu === i ? -1 : i; draw(); var n = app.querySelector('[data-menu="' + i + '"]'); if (n) n.focus({ preventScroll: true }); return; }
        var a = b.getAttribute('data-act'); if (!a || menu < 0) return;
        k = list[menu]; menu = -1; draw();
        if (a === 'pin' && confirm(tl('ล้างรหัสของ {0}? เข้าครั้งถัดไปจะตั้งรหัสใหม่', k.nick) + (k.admin ? '\n' + tl('สิทธิ์ Admin จะถูกถอดด้วย ติ๊กใหม่ได้หลังตั้งรหัสแล้ว') : ''))) act('adminResetPin', k, {}, tl('ล้างรหัสของ {0} แล้ว', k.nick));
        if (a === 'del' && confirm(tl('ลบชื่อ {0}? คะแนนยังอยู่ในชีต แต่ชื่อจะหายจาก Score Board', k.nick))) act('adminDelete', k, {}, tl('ลบ {0} แล้ว', k.nick));
        if (a === 'cls') classDlg(k);
      });
      tb.addEventListener('change', function (e) {
        var b = e.target, k;
        if (b.hasAttribute('data-adm')) {
          k = list[+b.getAttribute('data-adm')]; var on = b.checked;
          if (!confirm(on ? tl('ตั้ง {0} เป็น Admin? จะจัดการรายชื่อเด็กและเห็นเฉลยได้ และเว็บจะไม่บันทึกคะแนนของชื่อนี้', k.nick) : tl('ถอด {0} จาก Admin?', k.nick))) { b.checked = !on; return; }
          b.disabled = true;
          return act('adminSet', k, { on: on ? '1' : '0' }).then(function (ok) { if (!ok) return; k.admin = on; draw(); UI.toast(on ? tl('ตั้ง {0} เป็น Admin แล้ว', k.nick) : tl('ถอด {0} จาก Admin แล้ว', k.nick)); });
        }
        if (!b.hasAttribute('data-vip')) return;
        k = list[+b.getAttribute('data-vip')]; b.disabled = true; k.vip = b.checked;
        act('adminVip', k, { vip: b.checked ? '1' : '0' }).then(function () { b.disabled = false; });
      });
      function classDlg(k) {
        var ov = UI.dlg('<h1 id="dlgt">' + tl('ชั้น/ห้องของ {0} ปี {1}', esc(k.nick), yr(r.year)) + '</h1><form class="u" style="display:grid;gap:var(--u)">' + classFields(k.grade, k.room) + '<div class="u-bs"><button type="button" class="u-btn" data-no>' + tl('ยกเลิก') + '</button><button type="submit" class="u-btn u-p">' + tl('บันทึก') + '</button></div></form>'), f = ov.querySelector('form');
        ov.querySelector('[data-no]').onclick = UI.close;
        f.onsubmit = function (e) { e.preventDefault(); if (!f.grade.value || !f.room.value) return; var q = { grade: f.grade.value, room: f.room.value }; UI.close(); act('adminClass', k, q, tl('ตั้งชั้นของ {0} แล้ว', k.nick)); };
      }
    }).catch(failed);
  }

  /* ---------- เส้นทาง ----------
     ทุกหน้า (ยกเว้น login/register/free) ต้องเข้าสู่ระบบ ผู้มาเยือนเปิดได้แค่หน้าเกมกับเกม (ไม่รวม Score Board) · หน้า VIP ตรวจสิทธิ์ก่อนเปิดเสมอ คนที่ไม่ใช่ VIP กลับหน้าแรก */
  var VIP_ROUTES = { lessons: 1, weak: 1 };
  function route() {
    stopSpeech(); pinKeys = null;
    if (!discOpen) UI.close();
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean), top = parts[0] || '';
    var inQuiz = top === 's' && parts.length >= 3 || top === 'weak' && parts.length === 2;
    if (!inQuiz) { quiz = null; clearNow(); }
    var ng = top === 'game' && window.Games && window.Games[parts[1]] && window.Games[parts[1]].ui;
    app.classList.toggle('gamemode', top === 'game' && !ng);
    document.body.setAttribute('data-v', ng ? parts[1] : top || 'home'); document.body.toggleAttribute('data-ng', !!ng); // data-ng = กำลังเล่นเกมแบบใหม่
    topBar(top);
    return boot().then(checkMe).then(function () {
      topBar(top);
      if (!inQuiz) disclaimer();
      document.body.toggleAttribute('data-free', !me && !!guest);
      if (top === 'register') return me ? location.replace('#/') : ACPOK ? registerPage() : askAcpPage();
      if (top === 'login') return me ? location.replace('#/') : loginPage();
      if (top === 'free') return me || guest ? location.replace('#/games') : freePage();
      if (!me && guest && top === 'games' && parts[1] !== 'board') return gamesPage();
      if (!me && guest && top === 'game') return gamePage(parts[1]);
      if (!me) return location.replace('#/login');
      if ((me.needEnroll || me.needReal) && !isAdmin()) return welcomePage();
      if (VIP_ROUTES[top] && !isVip()) return location.replace('#/');
      if (parts[1] === 'last' || parts[3] === 'last') { if (!isVip()) return location.replace('#/' + parts.slice(0, parts.length - 1).join('/')); }
      if (top === 'admin') return isAdmin() ? adminPage() : location.replace('#/');
      if (top === 'me') return mePage();
      if (top === 'roblox') return robloxPage();
      if (top === 'level' || top === 'practice') return location.replace('#/'); // ลิงก์เว็บรุ่นเก่า
      if (top === 'games' && parts[1] !== 'board') return gamesPage();
      if (top === 'game') return gamePage(parts[1]);
      if (!top) return homePage();
      if (top === 'board' && /^g-/.test(parts[1])) return location.replace('#/games/board/' + parts[1].slice(2)); // ลิงก์ Score Board เกมแบบเก่า
      // Score Board เกมไม่ต้องมีเนื้อหาบทเรียนของชั้นนั้น เปิดได้ทุกชั้น
      if (top === 'games') return examsFile().then(function (ex) { return gameBoardPage({ g: gradeOf(level(ex).g || 'p1'), y: acadYear() }, parts[2]); });
      return curCtx().then(function (ctx) {
        if (!ctx || ctx.none) return location.replace('#/');
        if (top === 'board') return boardPage(ctx, parts[1]);
        if (top === 'timetable' || top === 'scope') return examPage(ctx, top);
        if (top === 'weak') {
          if (!parts[1]) return weakPage(ctx);
          var ws = subjectOf(ctx, parts[1]); return ws ? weakGo(ctx, ws) : notFound();
        }
        if (top === 'lessons') {
          if (!parts[1]) return lessonsPage(ctx);
          var ls = subjectOf(ctx, parts[1]); if (!ls) return notFound();
          if (!parts[2]) return lessonsPage(ctx, ls.id);
          if (parts[2] === 'slides') return lessonSlidesPage(ctx, ls);
          if (parts[2] === 'c' && chapterOf(ls, parts[3])) return chapterPage(ctx, ls.id, parts[3], parts[4]);
          return notFound();
        }
        if (top === 'print') { var ps = subjectOf(ctx, parts[1]); return ps ? printPage(ctx, ps, parts[2]) : notFound(); }
        if (top === 's') {
          var s = subjectOf(ctx, parts[1]); if (!s) return notFound();
          if (!parts[2]) return subjectPage(ctx, s);
          var last = parts[3] === 'last';
          if (parts[2] === 'exam' && examQCount(s)) return last ? showLast(examSource(ctx, s)) : startQuiz(examSource(ctx, s));
          var c = chapterOf(s, parts[2]);
          if (c && c.quiz && c.quiz.length) return last ? showLast(chapterSource(ctx, s, c)) : startQuiz(chapterSource(ctx, s, c));
          return notFound();
        }
        notFound();
      });
    }).catch(failed);
  }

  /* ---------- แถบหัวเว็บ: ระดับ ข้อมูลของฉัน ความเร็วเสียง โหมดมืด font และเมนู ---------- */
  var FONTS = [['Anuphan', 'Anuphan'], ['Prompt', 'Prompt'], ['Sarabun', 'Sarabun'], ['Mali', 'Mali'], ['IBM Plex Sans Thai Looped', 'IBM Plex']];
  function fontKey() { return 'font-' + String(kid()).toLowerCase(); } // จำแยกตามชื่อเล่นในเครื่องนั้น
  function fontGet() { var v = lsGet(fontKey(), ''); return FONTS.some(function (f) { return f[0] === v; }) ? v : FONTS[0][0]; }
  function fontSet(v) { lsSet(fontKey(), v); document.documentElement.style.setProperty('--f', "'" + v + "'"); }
  function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
  var TOPV = '';
  function topBar(v) {
    if (v == null) v = TOPV; else TOPV = v;
    document.documentElement.style.setProperty('--f', "'" + fontGet() + "'");
    var tab = v === 's' || v === 'print' || v === 'timetable' || v === 'scope' ? '' : v === 'game' ? 'games' : v, inn = !!me;
    var o = { v: tab, inn: inn, lv: '', levels: [], dark: isDark(), speed: speedIdx(), fonts: FONTS, font: fontGet(),
      speeds: SPEEDS.map(function (x) { return [x.f + 'x', tl(x.t).replace(/^\S+\s/, '')]; }),
      nav: [isVip() && ['lessons', tl('ทบทวนบทเรียน')], ['', tl('แบบฝึกหัด')], ['board', 'Score Board'], isVip() && ['weak', tl('ข้อที่เคยผิด')], ['games', tl('เกม'), UI.svg('pad')], ['roblox', tl('เพื่อน Roblox'), UI.RBX], isAdmin() && ['admin', 'Admin']].filter(Boolean) };
    if (!inn || !CAT) return UI.header(o);
    o.levels = contentGrades().map(function (g) {
      var G = gradeOf(g);
      return { label: nm(G) + (me.grade === g ? ' ' + tl('(ชั้นของฉัน)') : ''), items: contentPeriods(g).map(function (p) { return [g + '|' + p, nm(G) + ' ' + perName(periodOf(p))]; }) };
    });
    var w = me;
    examsFile().then(function (ex) { if (me !== w || TOPV !== v) return; var L = level(ex); o.lv = L.none ? '' : L.g + '|' + L.p; UI.header(o); });
  }
  UI.on.level = function (v) {
    var a = v.split('|'), t = TOPV, keep = { lessons: 1, board: 1, timetable: 1, scope: 1, weak: 1 };
    lsSet(lvlKey(), { y: acadYear(), g: a[0], p: a[1] });
    var to = /^#\/games\/board/.test(location.hash) ? location.hash : '#/' + (keep[t] ? t : '');
    if (location.hash === to || to === '#/' && !location.hash) route(); else location.hash = to;
  };
  UI.on.speed = function (i) { try { localStorage.setItem('speechSpeed', String(i)); } catch (e) {} topBar(); };
  UI.on.theme = function () { var t = isDark() ? 'light' : 'dark'; try { localStorage.setItem('theme', t); } catch (e) {} document.documentElement.setAttribute('data-theme', t); topBar(); };
  UI.on.font = function (f) { fontSet(f); topBar(); };
  // สลับไทย/อังกฤษ: วาดหน้าเดิมใหม่ คำตอบที่ทำค้าง ช่องที่กรอกไว้ และตำแหน่งที่เลื่อนไว้ต้องอยู่ครบ เกมที่กำลังเล่นไม่เริ่มใหม่
  UI.on.lang = function () {
    LANG.set(LANG.get() === 'en' ? 'th' : 'en');
    if (discOpen) discDraw();
    if (stopEl) stopBtn();
    topBar();
    var y = window.pageYOffset, h = location.hash, id = (h.match(/^#\/game\/([^\/]+)/) || [])[1];
    if (id) {
      var gb = app.querySelector('.gamebar'), info = CAT && gamesList().filter(function (g) { return g.href === '#/game/' + id; })[0];
      if (gb) gb.outerHTML = gameBar(id);
      if (info) gameCrumbs(info, window.Games[id] && window.Games[id].ui);
      return;
    }
    if (quiz) {
      var q = quiz.src, n = q.make();
      ['title', 'note', 'crumbs', 'backLabel'].forEach(function (k) { q[k] = n[k]; });
      if (quiz.done) drawResult(quiz.right); else if (app.querySelector('.resume')) askResume(); else drawQuestion();
      return window.scrollTo(0, y);
    }
    var keep = [], pin = app.querySelector('.pm-pin'), ren = app.querySelector('[data-renbox]'), open = ren && !ren.hidden;
    app.querySelectorAll('form').forEach(function (f, i) { f.querySelectorAll('[name]').forEach(function (e) { keep.push([i, e.name, e.value]); }); });
    if (pin && /^#\/login/.test(h)) keep = [[0, 'nick', PNICK]];
    route().then(function () {
      if (location.hash !== h) return;
      var fs = app.querySelectorAll('form');
      keep.forEach(function (k) { var e = fs[k[0]] && fs[k[0]].querySelector('[name="' + k[1] + '"]'); if (e) { e.value = k[2]; if (e.oninput) e.oninput(); } });
      if (open && app.querySelector('[data-renbox]')) app.querySelector('[data-renbox]').hidden = false;
      window.scrollTo(0, y);
      var b = document.getElementById('lng'); if (b && !discOpen) b.focus({ preventScroll: true });
    });
  };
  window.addEventListener('hashchange', route);
  route();

})();
