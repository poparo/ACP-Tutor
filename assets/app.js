/* ACP-Tutor — static SPA (รุ่น 2 ธ.ค. 2569)
   เนื้อหาโหลดจาก data/*.json ตอนเปิดเว็บ (ดู docs/content-spec.md) ไม่มีอะไรฝังในโค้ด
   - data/index.json (GitHub Action สร้าง) บอกว่ามีไฟล์ไหน + hash ใช้ทำ ?v= ให้โหลดใหม่เฉพาะไฟล์ที่เปลี่ยน
   - เข้าใช้ด้วยชื่อเล่นภาษาอังกฤษ + รหัส 4 หลัก ตรวจที่ Apps Script ทุกครั้งที่เปิดเว็บ (สิทธิ์ VIP มาจากชีต)
   - เมนู VIP (บทเรียน ทบทวนข้อผิด ผลล่าสุด เกม) ตรวจสิทธิ์ก่อนเปิดทุกหน้า คนที่ไม่ใช่ VIP เข้าลิงก์ตรงก็กลับหน้าแรก
   - Admin = ชื่อ Pyte (เห็นเฉลย ไม่ส่งคะแนน มีหน้า #/admin ติ๊ก VIP) */
(function () {
  'use strict';
  var CFG = window.SITE_CONFIG || { sheetUrl: '' };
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
  function kid() { return me ? me.nick : ''; }
  function isVip() { return !!(me && (me.vip || me.admin)); }
  function isAdmin() { return !!(me && me.admin); }
  function isParent() { return isAdmin(); } // admin เห็นเฉลยทุกที่ และไม่ส่งคะแนน
  function setMe(r, h) {
    me = { nick: r.nick, h: h || (me && me.h), vip: !!r.vip, admin: !!r.admin, year: r.year, grade: r.grade || '', room: r.room || 0,
      lastGrade: r.lastGrade || '', lastYear: r.lastYear || 0, needEnroll: !!r.needEnroll, needReal: !!r.needReal, rb: r.rb || '', real: r.real || '' };
    lsSet(SESS, me); lsSet('acp:lastNick', me.nick);
    return me;
  }
  function logout() { me = null; lsSet(SESS, null); scoreCache = {}; location.hash = '#/login'; }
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
  function hasContent(g, p) { var v = IDX.periods[g] && IDX.periods[g][p]; return !!v && v !== 'outline'; } // ไฟล์ที่มีแค่หัวข้อ build-index ใส่ค่า "outline"
  function contentPeriods(g) { return (CAT.periods || []).map(function (p) { return p.id; }).filter(function (p) { return hasContent(g, p); }); }
  function contentGrades() { return (CAT.grades || []).map(function (g) { return g.id; }).filter(function (g) { return contentPeriods(g).length; }); }

  /* ปีการศึกษา (พ.ศ.): พ.ค.–ธ.ค. = ปีนี้, ม.ค.–เม.ย. = ปีที่แล้ว (ตรงกับ Code.gs) */
  function bkk() { return new Date(Date.now() + 7 * 3600e3); } // เวลาไทย (อ่านด้วย getUTC*)
  function acadYear() { var d = bkk(); return (d.getUTCMonth() >= 4 ? d.getUTCFullYear() : d.getUTCFullYear() - 1) + 543; }
  function todayStr() { return bkk().toISOString().slice(0, 10); }
  /* ตารางสอบ: ไฟล์ปี Y ใช้ได้ถึงสิ้น ก.พ. ของ ค.ศ. Y−543+1 มีหลายไฟล์ใช้ปีมากสุด */
  function examsFile() {
    var today = todayStr();
    var ys = Object.keys(IDX.exams || {}).map(Number).filter(function (y) { return today < (y - 542) + '-03-01'; }).sort(function (a, b) { return b - a; });
    if (!ys.length) return Promise.resolve(null);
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
  // ระดับที่กำลังดู {g, p}: เลือกเองใน #/level ไม่งั้นใช้ชั้นของปีนี้ + ช่วงสอบเริ่มต้น
  function level(ex) {
    var L = lsGet(lvlKey(), null);
    if (L && L.y === acadYear() && hasContent(L.g, L.p)) return L;
    var g = (me && (me.grade || me.lastGrade)) || '';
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
      return { g: gradeOf(gid), p: periodOf(pid), d: d, ex: examList(ex, gid, pid), y: acadYear() };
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
  function nextExam(ctx) {
    var now = Date.now(), today = todayStr(), list = (ctx.ex || []).filter(function (x) { return x.date >= today; });
    list.sort(function (a, b) { return examAt(a) - examAt(b); });
    var x = list[0]; if (!x) return null;
    var s = (ctx.d.subjects || []).filter(function (s) { return s.id === x.subject; })[0];
    var days = Math.round((Date.parse(x.date + 'T00:00:00+07:00') - Date.parse(today + 'T00:00:00+07:00')) / 864e5);
    return s ? { s: s, x: x, days: days, now: now } : null;
  }
  var TH_MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  function thDate(iso) { var p = String(iso).split('-'); return Number(p[2]) + ' ' + TH_MON[Number(p[1]) - 1]; }
  function classText(g, room) { var G = gradeOf(g); return G.name + (room ? '/' + room : ''); }

  var app = document.getElementById('app');
  var crumbs = document.getElementById('crumbs');
  var KEYS_TH = ['ก', 'ข', 'ค', 'ง', 'จ'], KEYS_EN = ['a', 'b', 'c', 'd', 'e'];
  function keysFor(lang) { return lang === 'en' ? KEYS_EN : KEYS_TH; }
  var TABS = [
    { id: 'slides', label: '🎞️ สไลด์', need: 'slides' },
    { id: 'explain', label: '📖 อธิบาย' },
    { id: 'games', label: '🎮 เกม', chap: 'games' },
    { id: 'mindmap', label: '🧠 Mindmap' },
    { id: 'summary', label: '📝 สรุป' },
    { id: 'quiz', label: '✏️ แบบฝึกหัด' },
    { id: 'answers', label: '🔑 เฉลย' }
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
  function render(html) {
    app.innerHTML = html;
    window.scrollTo(0, 0);
    fitBooks();
    var first = app.querySelector('[data-autofocus]') || app.querySelector('.tile,.btn,.choice');
    if (first && matchMedia('(min-width:1600px)').matches) first.focus();
  }
  function notFound() {
    setCrumbs([]);
    render('<div class="qintro"><h2>ไม่พบหน้านี้</h2><p class="sub">ลิงก์อาจเก่าแล้ว หรือยังไม่มีเนื้อหา</p><a class="btn" href="#/">กลับหน้าแรก</a></div>');
  }
  function loading(msg) { render('<p class="sub">' + esc(msg || 'กำลังโหลด…') + '</p>'); }
  function failed(err) {
    render('<div class="qintro"><h2>โหลดไม่สำเร็จ</h2><p class="sub">' + esc(err && err.message || 'ตรวจอินเทอร์เน็ตแล้วลองใหม่') + '</p><div class="actions" style="justify-content:center"><button class="btn" data-reload>ลองใหม่</button></div></div>');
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
    return [{ label: 'หน้าแรก', href: '#/' }].concat(s ? [{ label: s.name, href: '#/s/' + s.id }] : [], extra || []);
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
  var SPEEDS = [{ f: 0.75, t: '🐢 ช้า' }, { f: 1, t: '🔈 ปกติ' }, { f: 1.25, t: '🐇 เร็ว' }, { f: 1.5, t: '🚀 เร็วมาก' }];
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
    text = blankFix(text, lang);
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
      stopEl.textContent = '⏹ หยุดเสียง';
      stopEl.addEventListener('click', stopSpeech);
      document.body.appendChild(stopEl);
    }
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
    if (sayBtn) { sayBtn.textContent = sayBtn.getAttribute('data-label') || '🔊 ฟัง'; sayBtn.classList.remove('on'); }
    sayBtn = null;
  }
  function sayToggle(btn, text, lang) {
    if (!('speechSynthesis' in window)) { alert('เครื่องนี้อ่านออกเสียงไม่ได้'); return; }
    var again = sayBtn === btn;
    speechSynthesis.cancel(); sayReset();
    if (again) { stopShow(0); return; }
    var u = new SpeechSynthesisUtterance(sayFix(text, lang || 'en-US'));
    u.lang = lang || 'en-US'; u.rate = rateOf();
    var gen = stopShow(1);
    u.onend = u.onerror = function () { stopDone(gen); if (sayBtn === btn) sayReset(); };
    sayBtn = btn; btn.textContent = '⏹ หยุด'; btn.classList.add('on');
    speechSynthesis.speak(u);
  }
  function storyText(s) { return plain(s).replace(/^\s*📖\s*/, ''); }
  function sayButton(text, lang, label) {
    label = label || '🔊 ฟัง';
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
    if (pick === null || pick === undefined || pick === '') return 'ไม่ได้ตอบ';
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
    if (t.th) h += '<details class="trans"><summary>🇹🇭 ดูคำแปล</summary><p>' + rich(t.th) + '</p></details>';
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
    return '<section class="games" style="--c:' + (s.color || '#4C6EF5') + '"><h2>🎮 เกมในบท (' + gs.length + ' ด่าน)</h2><p class="sub">แตะชื่อด่านเพื่อเปิดเกม แตะคำตอบได้เลย ไม่ต้องพิมพ์</p>' +
      gs.map(function (g, i) {
        var t = String(g.title || '').replace(/^🎮\s*(เกม|Game)\s*\d+\s*:\s*/i, '').replace(/^ด่าน\s*\d+\s*:\s*/, '');
        return '<details class="game"' + (i ? '' : ' open') + '><summary>🎮 ด่าน ' + (i + 1) + ': ' + rich(t) + '</summary><div class="gbody">' +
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
      '<button class="speak bookplay" data-bookplay data-label="🔊 ฟังทั้งเรื่อง (พลิกหน้าเอง)">🔊 ฟังทั้งเรื่อง (พลิกหน้าเอง)</button></div>' +
      (st.intro ? '<p class="sub">' + rich(st.intro) + '</p>' : '') +
      '<div class="book" data-page="0" data-lang="' + (lang === 'th' ? 'th-TH' : 'en-US') + '" aria-roledescription="หนังสือภาพ"><div class="bpages">';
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
        '<div class="pnum">หน้า ' + (i + 1) + '</div>' +
        (p.exam === false ? '<div class="ptag extra">⭐ เสริม</div>' : '<div class="ptag">📝 ออกสอบ</div>') +
        art +
        '<div class="ptext"><div class="chip">' + rich(p.chip) + '</div>' +
        (p.ex && p.ex.length ? '<div class="exrow">' + storyPics(p.ex, 'mini') + '</div>' : '') +
        '<figcaption>' + rich(p.text) + '</figcaption>' +
        (p.th ? '<div class="pth">🇹🇭 ' + rich(p.th) + '</div>' : '') +
        (p.note ? '<div class="pnote">' + rich(p.note) + '</div>' : '') +
        (p.acts ? actsHtml(p.acts) : '') +
        '<div class="psay">' + (p.teach ? '<button class="speak say" data-psay data-label="🧑‍🏫 ฟังครูสอน">🧑‍🏫 ฟังครูสอน</button> ' + sayButton(say, lang, '🔤 อ่านข้อความ') :
          '<button class="speak say" data-psay data-label="🔊 ฟังหน้านี้">🔊 ฟังหน้านี้</button>' +
          (p.th && lang !== 'th' ? ' ' + sayButton(p.sayTh || p.th, 'th', '🔊 ฟังภาษาไทย') : '')) + '</div></div>' +
        (i === n - 1 ? '<div class="theend" aria-hidden="true">🎉 จบเรื่องแล้ว เก่งมาก! 🎉</div>' : '') +
        '</figure>';
    });
    return h + '</div><div class="bnav">' +
      '<button class="bbtn bprev" aria-label="หน้าก่อน" disabled>◀</button>' +
      '<div class="bcount"><b>1</b> / ' + n + '</div>' +
      '<button class="bbtn bnext" aria-label="หน้าถัดไป">▶</button>' +
      '<button class="bbtn bfull" aria-label="เต็มจอ" title="เต็มจอ">⛶</button>' +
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
  function slidesHtml(s) {
    var decks = (s.slides || []).filter(function (d) { return /^[A-Za-z0-9_-]+$/.test(d.id); });
    if (!decks.length) return '<p class="sub">วิชานี้ยังไม่มีสไลด์</p>';
    var pick = decks.length > 1 ? '<div class="actions deckpick">' + decks.map(function (d, i) {
      return '<button class="btn' + (i ? ' alt' : '') + '" data-deck="' + i + '">🎞️ ' + esc(d.title) + '</button>';
    }).join('') + '</div>' : '<p class="sub">🎞️ ' + esc(decks[0].title) + '</p>';
    return pick + '<div class="slidewrap" id="slidewrap"><iframe id="slideframe" title="สไลด์" src="' + slideSrc(decks[0].id) + '" allowfullscreen mozallowfullscreen webkitallowfullscreen loading="lazy"></iframe></div>' +
      '<div class="actions"><button class="btn" data-slidefull>⛶ เต็มจอ</button>' +
      '<a class="btn alt" id="slideopen" href="https://docs.google.com/presentation/d/' + encodeURIComponent(decks[0].id) + '/present" target="_blank" rel="noopener">เปิดใน Google Slides ↗</a></div>' +
      '<p class="sub slidehint">ถ้าสไลด์ไม่ขึ้น ให้เข้าสู่ระบบ Google ด้วยบัญชีที่ดูไฟล์นี้ได้ หรือให้ผู้ปกครองเปิดสิทธิ์ดูไฟล์</p>';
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
    if (!m) return '<p class="sub">บทนี้ยังไม่มี mindmap</p>';
    var branches = (m.children || []).map(function (b, i) {
      b = typeof b === 'string' ? { label: b } : b;
      return '<div class="mm-branch" style="--c:' + (b.color || MM_COLORS[i % MM_COLORS.length]) + '"><details open><summary class="mm-head">' + rich(b.label) + '</summary>' +
        ((b.children || []).length ? '<ul class="mm-tree">' + b.children.map(function (k) { return mmNode(typeof k === 'string' ? { label: k } : k, 1); }).join('') + '</ul>' : '') +
        '</details></div>';
    }).join('');
    return '<div class="actions small"><button class="btn alt small" data-mm="open">กางทั้งหมด</button><button class="btn alt small" data-mm="close">พับทั้งหมด</button></div>' +
      '<div class="mindmap"><div class="mm-root">' + rich(m.label) + '</div><div class="mm-branches">' + branches + '</div></div>';
  }

  function answerListHtml(c, lang) {
    var KEYS = keysFor(lang);
    return (c.quiz || []).map(function (q, i) {
      var ch = isNum(q) ? '' : '<ol class="ans-choices">' + q.choices.map(function (x, k) {
        return '<li class="' + (k === q.answer ? 'ok' : '') + '"><span class="k">' + KEYS[k] + '</span> ' + rich(x) + (k === q.answer ? ' ✅' : '') + '</li>';
      }).join('') + '</ol>';
      return '<div class="rev"><div class="q">ข้อ ' + (i + 1) + '. ' + rich(q.q) + '</div>' + figHtml(q) + ch +
        '<div class="line">คำตอบ: <span class="ok">' + answerText(q) + '</span></div>' +
        (q.explain ? '<div class="why">' + ic('💡') + rich(q.explain) + '</div>' : '') + '</div>';
    }).join('');
  }

  function chapterPage(ctx, sid, cid, tab) {
    var s = subjectOf(ctx, sid); if (!s) return notFound();
    var c = chapterOf(s, cid); if (!c) return notFound();
    tab = tab || 'explain';
    var g = ctx.g, p = ctx.p, sbase = '#/lessons/' + s.id, base = sbase + '/c/' + c.id, qhref = '#/s/' + s.id + '/' + c.id;
    setCrumbs(crumbsFor(ctx, null, [{ label: 'บทเรียน', href: '#/lessons' }, { label: s.name, href: sbase }, { label: c.title }]));
    var idx = s.chapters.indexOf(c), prev = s.chapters[idx - 1], next = s.chapters[idx + 1];
    var open = answersOpen(ctx, s, c);
    var tabs = '<div class="ctabs" role="tablist">' + TABS.filter(function (t) { return (!t.need || (s[t.need] && s[t.need].length)) && (!t.chap || gamesOf(c).length); }).map(function (t) {
      var lock = t.id === 'answers' && !open ? ' 🔒' : '';
      return '<a role="tab" class="ctab' + (t.id === tab ? ' on' : '') + '" href="' + base + '/' + t.id + '"' + (t.id === tab ? ' aria-selected="true" data-autofocus' : '') + '>' + t.label + lock + '</a>';
    }).join('') + '</div>';
    var body = '';
    if (tab === 'slides' && s.slides && s.slides.length) {
      body = slidesHtml(s);
    } else if (tab === 'explain') {
      var detail = (c.explain || []).map(function (t) { return topicHtml(t, s.color, s.lang); }).join('');
      body = c.story
        ? storyHtml(c.story, s, idx + 1) + (detail ? '<details class="more"><summary>📚 อ่านแบบละเอียด (ทบทวนกับพ่อแม่)</summary>' + detail + '</details>' : '')
        : (detail || '<p class="sub">บทนี้ยังไม่มีคำอธิบาย</p>');
      var ng = gamesOf(c).length;
      if (ng) body = '<p><a class="btn green jumpg" href="' + base + '/games">🎮 เล่นเกมในบท (' + ng + ' ด่าน)</a></p>' + body;
    } else if (tab === 'games' && gamesOf(c).length) {
      body = gamesHtml(c, s);
    } else if (tab === 'mindmap') {
      body = mindmapHtml(c.mindmap);
    } else if (tab === 'summary') {
      body = c.summary && c.summary.length
        ? '<section class="topic summary" style="--c:' + (s.color || '#4C6EF5') + '"><h3>สรุปสั้น ๆ ก่อนสอบ</h3><ul>' + c.summary.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul></section>'
        : '<p class="sub">บทนี้ยังไม่มีสรุป</p>';
    } else if (tab === 'quiz') {
      var sc = getScore(g.id, p.id, s.id + '/' + c.id), n = (c.quiz || []).length;
      body = n ? '<div class="qintro"><div class="big">✏️</div><h2>แบบฝึกหัด ' + n + ' ข้อ</h2>' +
        '<p class="sub">ตอบให้ครบทุกข้อ แล้วกด "ส่งคำตอบ" จะเห็นคะแนนและเฉลยทันที' + (c.quiz.some(isNum) ? ' (บางข้อให้พิมพ์ตัวเลขคำตอบ)' : '') + '</p>' +
        (sc ? '<p>ครั้งล่าสุดได้ <b>' + sc.last + '/' + sc.total + '</b> • ดีที่สุด ' + sc.best + '/' + sc.total + '</p>' : '') +
        '<div class="actions" style="justify-content:center"><a class="btn green" href="' + qhref + '" data-autofocus>เริ่มทำแบบฝึกหัด ▶</a>' +
        (isVip() ? lastBtn(qhref + '/last', lastOf(g.id, p.id, s.id + '/' + c.id)) : '') + '</div></div>' : '<p class="sub">บทนี้ยังไม่มีแบบฝึกหัด</p>';
    } else if (tab === 'answers') {
      body = open ? '<h2>เฉลยแบบฝึกหัด</h2>' + answerListHtml(c, s.lang)
        : '<div class="qintro"><div class="big">🔒</div><h2>เฉลยจะเปิดหลังส่งคำตอบ</h2><p class="sub">ลองทำแบบฝึกหัดบทนี้ให้เสร็จก่อนนะ แล้วเฉลยจะเปิดให้ดู</p>' +
          '<a class="btn green" href="' + qhref + '">ไปทำแบบฝึกหัด ▶</a></div>';
    } else return notFound();
    var links = (c.links || []).map(function (l) { return '<a class="btn" href="' + esc(l.href) + '">' + esc(l.label) + '</a>'; }).join('');
    var chNav = '<div class="actions">' +
      (prev ? '<a class="btn alt" href="' + sbase + '/c/' + prev.id + '">◀ ' + esc(prev.title) + '</a>' : '') +
      '<a class="btn alt" href="' + sbase + '">📚 รายชื่อบท</a>' +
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
      '<p class="sub">ทำค้างไว้ ตอบแล้ว ' + done + ' จาก ' + n + ' ข้อ คำตอบที่ตอบไว้ยังอยู่ครบ</p>' +
      '<div class="actions" style="justify-content:center"><button class="btn green" data-resume data-autofocus>ทำต่อจากข้อ ' + (quiz.cur + 1) + '</button>' +
      '<button class="btn alt" data-restart>เริ่มใหม่</button></div></div>');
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
  function lastBtn(href, L) { return L ? '<a class="btn" href="' + href + '">📋 ดูผลครั้งล่าสุด (' + L.right + '/' + L.items.length + ')</a>' : ''; }
  function showLast(src) {
    if (resumeQuiz(src)) return; // กำลังทำข้อที่ผิดซ้ำจากหน้านี้แล้วรีเฟรช
    var L = lastOf(src.ctx.g.id, src.ctx.p.id, src.scoreId);
    if (!L || L.sig !== quizSig(src.questions) || !validItems(L.items, src.questions)) {
      setCrumbs(crumbsFor(src.ctx, src.s, src.crumbs));
      return render('<div class="qintro"><div class="big">' + (pmode() ? '' : '📋') + '</div><h2>ยังไม่มีผลครั้งล่าสุด</h2><p class="sub">ทำแบบฝึกหัดให้ครบก่อน แล้วจะกลับมาดูข้อที่ผิดได้ที่นี่</p>' +
        '<a class="btn green" href="' + src.again + '" data-autofocus>เริ่มทำแบบฝึกหัด' + (pmode() ? '' : ' ▶') + '</a></div>');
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
  var WEAK_NOTE = 'ชุดนี้รวมข้อที่เคยตอบผิดตอนทำแบบฝึกหัดแต่ละบทครบทั้งชุด (ใช้รอบล่าสุดของแต่ละบท) ' +
    'ข้อจะอยู่ในชุดนี้ไปจนกว่าจะทำบทนั้นครบทั้งชุดใหม่ ทำชุดนี้กี่รอบก็ไม่ลบข้อออก ฝึกได้เรื่อย ๆ จนจำได้';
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
    return { ctx: ctx, s: s, title: s.name + ' • ทบทวนข้อที่เคยทำผิด', questions: qs, tags: tags, scoreId: s.id + '/weak', logSubject: s.name + ' › ทบทวนจุดอ่อน',
      sid: s.id, cid: 'weak', kind: 'ทบทวนจุดอ่อน', noKeep: true, note: WEAK_NOTE, crumbs: [{ label: 'ทบทวนข้อที่เคยทำผิด', href: '#/weak' }, { label: s.name }],
      back: '#/weak', backLabel: 'กลับหน้าทบทวนข้อที่เคยทำผิด', again: '#/weak/' + s.id };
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

  function drawQuestion() {
    var src = quiz.src, s = src.s;
    setCrumbs(crumbsFor(src.ctx, s, src.crumbs));
    var it = quiz.items[quiz.cur], q = src.questions[it.qi], n = quiz.items.length, par = isParent();
    var answered = quiz.items.filter(hasPick).length;
    var dots = quiz.items.map(function (x, i) {
      return '<button class="dot' + (hasPick(x) ? ' answered' : '') + (i === quiz.cur ? ' current' : '') + '" data-go="' + i + '" aria-label="ข้อ ' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('');
    var body, spoken;
    if (isNum(q)) {
      body = '<div class="numans"><input id="numin" class="numin" type="text" inputmode="' + (String([].concat(q.answer)[0]).indexOf('/') >= 0 ? 'text' : 'decimal') + '" autocomplete="off" placeholder="พิมพ์คำตอบ" value="' + esc(it.pick == null ? '' : it.pick) + '">' +
        (q.unit ? '<span class="unit">' + esc(q.unit) + '</span>' : '') + '</div>';
      spoken = plain(q.q);
    } else {
      var longest = Math.max.apply(null, q.choices.map(function (c) { return String(c).length; }));
      body = '<div class="choices' + (longest < 18 ? ' two' : '') + '">' + it.order.map(function (k, j) {
        return '<button class="choice' + (it.pick === k ? ' sel' : '') + (par && k === q.answer ? ' right' : '') + '" data-pick="' + k + '"><span class="k">' + keysFor(s.lang)[j] + '</span><span>' + rich(q.choices[k]) + '</span></button>';
      }).join('') + '</div>';
      spoken = [plain(q.q)].concat(it.order.map(function (k, j) { return (s.lang === 'en' ? '' : 'ข้อ ') + keysFor(s.lang)[j] + ', ' + plain(q.choices[k]); }));
    }
    var peek = par ? '<div class="peek">' + ic('🔑') + 'เฉลย: <b>' + answerText(q) + '</b>' + (q.explain ? '<div>' + rich(q.explain) + '</div>' : '') + '</div>' : '';
    var last = quiz.cur === n - 1;
    render('<div class="qhead"><h1>' + ic('✏️') + (pmode() ? tHtml(src.title, src.topics) : esc(src.title)) + (quiz.retry ? ' (ทำข้อที่ผิดอีกครั้ง)' : '') + '</h1><span id="qcount">ตอบแล้ว ' + answered + '/' + n + '</span></div>' +
      '<div class="dots">' + dots + '</div>' +
      '<div class="qcard"><div class="qhead"><b>ข้อ ' + (quiz.cur + 1) + (src.tags ? ' <span class="sub">• ' + esc(src.tags[it.qi]) + '</span>' : '') + '</b><button class="speak" data-speak title="ฟังคำถาม">' + ic('🔊') + 'ฟังคำถาม</button></div>' +
      (q.passage ? '<div class="passage">' + (s.lang === 'en' ? '<div class="passhead">' + sayButton(q.passage, s.lang, ic('🔊') + 'ฟังเรื่อง') + '</div>' : '') + rich(q.passage) + '</div>' : '') +
      figHtml(q) + '<div class="qtext">' + rich(q.q) + '</div>' + body + peek + '</div>' +
      '<div class="qnav"><button class="btn alt" data-prev ' + (quiz.cur === 0 ? 'disabled' : '') + '>◀ ข้อก่อน</button>' +
      (last ? '<button class="btn green" data-submit>' + ic('✅') + 'ส่งคำตอบ</button>' : '<button class="btn" data-next>ข้อต่อไป ▶</button>') + '</div>');
    app.querySelector('[data-speak]').onclick = function () { speak(spoken, s.lang === 'en' ? 'en-US' : 'th-TH'); };
    var inp = app.querySelector('#numin');
    if (inp) {
      inp.oninput = function () {
        it.pick = inp.value.trim() === '' ? null : inp.value.trim();
        var d = app.querySelectorAll('.dot')[quiz.cur]; if (d) d.classList.toggle('answered', hasPick(it));
        var cnt = document.getElementById('qcount'); if (cnt) cnt.textContent = 'ตอบแล้ว ' + quiz.items.filter(hasPick).length + '/' + n;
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
    if (missing && !confirm('ยังไม่ได้ตอบ ' + missing + ' ข้อ จะส่งเลยไหม?')) return;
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
    var msg = pmode() ? (pct === 1 ? 'ถูกทุกข้อ' : 'ผิด ' + (n - right) + ' ข้อ ดูเฉลยด้านล่าง') : pct === 1 ? 'เก่งมาก ถูกทุกข้อเลย!' : pct >= 0.8 ? 'เก่งมาก เกือบเต็มแล้ว!' : pct >= 0.5 ? 'ดีแล้ว ลองดูข้อที่ผิดอีกนิดนะ' : 'ไม่เป็นไร อ่านสรุปแล้วลองใหม่นะ';
    var wrongIdx = [];
    var rev = quiz.items.map(function (x, i) {
      var q = qs[x.qi], ok = isRight(q, x.pick);
      if (!ok) wrongIdx.push(x.qi);
      return '<div class="rev' + (ok ? '' : ' wrong') + '" data-kind="' + (ok ? 'ok' : 'bad') + '">' +
        '<div class="q">' + (pmode() ? '<span class="mark ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'ถูก' : 'ผิด') + '</span>' : (ok ? '✅' : '❌')) + ' ข้อ ' + (i + 1) + '. ' + rich(q.q) + '</div>' + figHtml(q) +
        '<div class="line">' + (pmode() ? 'คำตอบที่เลือก' : 'หนูตอบ') + ': <span class="' + (ok ? 'ok' : 'bad') + '">' + pickText(q, x.pick) + '</span></div>' +
        (ok ? '' : '<div class="line">คำตอบที่ถูก: <span class="ok">' + answerText(q) + '</span></div>') +
        (q.explain ? '<div class="why">' + ic('💡') + rich(q.explain) + '</div>' : '') + '</div>';
    }).join('');
    var when = quiz.viewAt ? new Date(quiz.viewAt).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    render((when ? '<p class="sub">' + ic('📋') + 'ผลรอบทำครบครั้งล่าสุด • ' + esc(when) + '</p><div class="notice">นี่คือผลตอนทำครบทั้งชุดครั้งล่าสุด ข้อที่ผิดคือจุดที่ควรทวน กด "ทำเฉพาะข้อที่ผิด" ฝึกได้กี่รอบก็ได้ ผลนี้จะไม่เปลี่ยน จนกว่าจะทำใหม่ครบทั้งชุด</div>' : '') +
      (src.note && !when ? '<div class="notice">' + esc(src.note) + '</div>' : '') +
      '<div class="score"><div>' + esc(pmode() ? tParts(src.title).t : src.title) + ' • ' + esc(g.name) + ' ' + esc(p.name) + '</div>' +
      '<div class="num">' + right + ' / ' + n + '</div>' + (pmode() ? '<div class="pct">' + Math.round(pct * 100) + '%</div>' : '<div class="stars">' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '</div>') + '<div>' + msg + '</div></div>' +
      '<div class="actions">' + (wrongIdx.length ? '<button class="btn" data-retry data-autofocus>' + ic('🔁') + 'ทำเฉพาะข้อที่ผิด (' + wrongIdx.length + ')</button>' : '') +
      '<button class="btn green" data-again>' + ic('✏️') + 'ทำใหม่ทั้งหมด</button><a class="btn alt" href="' + src.back + '">' + esc(src.backLabel || '📖 กลับไปอ่านสรุป') + '</a></div>' +
      '<div class="tabs"><button class="btn alt" data-filter="all">ดูทุกข้อ</button><button class="btn alt" data-filter="bad">ดูเฉพาะข้อผิด</button></div>' +
      '<h2>ตรวจคำตอบ</h2><div id="revs">' + rev + '</div>');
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
    return { ctx: ctx, s: s, title: (c.level2 ? 'สอบรวม: ' : '') + c.title, topics: c.topics || '', questions: c.quiz, scoreId: s.id + '/' + c.id, logSubject: s.name + ' › ' + c.title,
      sid: s.id, cid: c.id, crumbs: [{ label: tParts(c.title).t }], back: '#/s/' + s.id, backLabel: 'กลับรายการแบบฝึกหัด',
      again: base, doneKey: doneKey(ctx, s, c) };
  }
  function examSource(ctx, s) {
    var pool = [];
    examChapters(s).forEach(function (c) { (c.quiz || []).forEach(function (q) { pool.push(q); }); });
    var title = (s.exam && s.exam.title) || 'ข้อสอบรวม';
    return { ctx: ctx, s: s, title: 'สอบรวม: ' + title, questions: pool, size: s.exam && s.exam.size, scoreId: s.id + '/exam',
      logSubject: s.name + ' › ' + title, sid: s.id, cid: 'exam', kind: 'สอบรวม', crumbs: [{ label: 'สอบรวม' }], back: '#/s/' + s.id, backLabel: 'กลับรายการแบบฝึกหัด', again: '#/s/' + s.id + '/exam' };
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
    if (tg === 'INPUT' || tg === 'TEXTAREA') return;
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
  function tieRows(list, rkFn, name, cells) {
    var me = String(kid() || '').toLowerCase(), groups = [];
    list.forEach(function (k) { var g = groups[groups.length - 1]; if (g && g.rank === k.rank) g.kids.push(k); else groups.push({ rank: k.rank, kids: [k] }); });
    return groups.map(function (g) {
      var ks = g.kids.slice().sort(function (a, c) { return a.kid.toLowerCase() < c.kid.toLowerCase() ? -1 : 1; }); // เรียงตามชื่ออังกฤษ A–Z
      return '<tr' + (ks.some(function (k) { return k.kid.toLowerCase() === me; }) ? ' class="me"' : '') + '><td>' + rkFn(g.rank - 1) + '</td><td><b>' +
        ks.map(function (k) { return esc(name(k.kid)); }).join('<br>') + '</b></td>' + cells(ks) + '</tr>';
    }).join('');
  }
  function doneCell(ks, n) { // คอลัมน์ "ผ่านแล้ว" (ไป๊ 21 ธ.ค.): นับเฉพาะบทที่ได้ 70% ขึ้นไป คนอันดับร่วมผ่านไม่เท่ากัน โชว์ทีละบรรทัดตรงกับชื่อ
    var same = ks.every(function (k) { return k.pass === ks[0].pass; });
    return '<td>' + (same ? ks[0].pass + '/' + n : ks.map(function (k) { return k.pass + '/' + n; }).join('<br>')) + '</td>';
  }
  /* เกณฑ์ผ่าน 70% (ไป๊ 21 ธ.ค.): บอร์ดรายบททั้งสองลิงก์มีแสตมป์ ผ่าน (เขียว) / ยังไม่ผ่าน (เทา ไม่ใช้สีแดง ไม่ให้เด็กน้อยใจ)
     หน้าฝึกสอบนับรางวัล (Roblox ถ้วย) จากบทที่ผ่านเท่านั้น ใช้ score*10 >= total*7 กันทศนิยมคลาด ต้องตรงกับ Code.gs */
  function passed(e) { return !!e && e.total > 0 && e.score * 10 >= e.total * 7; }
  var PASS_NOTE = '<p class="passnote">เกณฑ์ผ่าน 70%</p>';
  function stamp(e) { return passed(e) ? '<span class="stamp ok">ผ่าน</span>' : '<span class="stamp no">ยังไม่ผ่าน</span>'; }
  function chapCells(ks) { var k = ks[0]; return '<td>' + k.score + '/' + k.total + '</td><td class="muted">' + Math.round(k.pct * 100) + '%</td><td>' + stamp(k) + '</td>'; }
  /* บอร์ด = บทที่มีแบบฝึกหัด + ข้อสอบรวม Lv1 + บท level2 (Lv2) ต่อท้าย ทุกชุดนับเกณฑ์ผ่าน 70% และฉลองผ่านครบ */
  function prBoards(s) {
    var chs = (s.chapters || []).filter(function (c) { return c.quiz && c.quiz.length; });
    function board(c) {
      return { id: s.id + '/' + c.id, s: s, c: c, cid: c.id, lv2: !!c.level2, title: (c.level2 ? 'สอบรวม: ' : '') + c.title, topics: c.topics || '',
        names: oldNames(s, c), kind: 'แบบฝึกหัด', total: c.quiz.length, href: '#/s/' + s.id + '/' + c.id };
    }
    var out = chs.filter(function (c) { return !c.level2; }).map(board), lv2 = chs.filter(function (c) { return c.level2; }).map(board);
    var pool = examQCount(s);
    if (pool) {
      var t = (s.exam && s.exam.title) || 'ข้อสอบรวม';
      out.push({ id: s.id + '/exam', s: s, cid: 'exam', exam: true, title: 'สอบรวม: ' + t, names: oldNames(s, { title: t, was: s.exam && s.exam.was }), kind: 'สอบรวม',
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
  var ART = window.PM_ART || { icon: function () { return ''; }, art: function () { return ''; }, hero: function () { return ''; }, medal: null };
  function rk(i) { return i < 3 && ART.medal ? '<span class="rkm" title="อันดับ ' + (i + 1) + '">' + ART.medal(i + 1) + '</span>' : '<span class="rk' + (i < 3 ? ' rk' + (i + 1) : '') + '">' + (i + 1) + '</span>'; }
  // ชื่อวิชาเต็มตาม JSON เสมอ (วิชาไทยกับ EP เป็นคนละวิชา ห้ามย่อหรือรวม)
  function sjName(s) { return '<span class="sjn">' + '<span class="sji" aria-hidden="true">' + esc(s.icon || '') + '</span>' + '<span>' + esc(s.name) + '</span></span>'; }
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
  function tHtml(title, topics) {
    var p = tParts(title, topics);
    return '<span class="tt">' + esc(p.t) + '</span>' + p.d.map(function (x) { return '<small class="tp">' + esc(x) + '</small>'; }).join('');
  }
  function miniBar(p) { return '<span class="mbar"><i style="width:' + Math.round((p || 0) * 100) + '%"></i></span>'; }
  function prOverallHtml(T, limit) {
    var me = String(kid() || '').toLowerCase(), list = T.overall;
    if (!list.length) return '<p class="sub">ยังไม่มีใครทำแบบฝึกหัด</p>';
    return '<div class="tablewrap"><table class="table pm-board"><tr><th>อันดับ</th><th>ชื่อ</th><th>คะแนนรวม</th><th>ผ่านแล้ว</th></tr>' +
      tieRows(list.slice(0, limit || list.length), rk, champName(T.champ), function (ks) { return '<td><b>' + pct(ks[0].pct) + '</b></td>' + doneCell(ks, T.boards.length); }) + '</table></div>';
  }
  function champName(ch) { return function (en) { return en + (ch && ch[String(en).toLowerCase()] ? ' 🏆' : ''); }; }
  function prBoardHtml(b, T) {
    return '<section class="pm-card pm-bcard"' + scStyle(b.s) + '><h3>' + tHtml(b.title, b.topics) + '</h3>' + PASS_NOTE + (b.list.length ? '<table class="table pm-board">' + tieRows(b.list, rk, champName(T && T.champ), chapCells) + '</table>' : '<p class="sub">ยังไม่มีใครทำ</p>') + '</section>';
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
    var lv = champ ? 3 : 1, title = champ ? 'สุดยอด! ผ่านครบทุกชุดแล้ว' : 'เต็ม 100% ชุดนี้!';
    celebrating = true;
    fireworks(lv, title, function () { celebrating = false; rewardBox(champ, stars); });
  }
  function rewardBox(champ, stars) {
    var parts = [];
    if (champ) parts.push('<li><b>ได้ถ้วยแชมป์ 🏆</b><br><span class="muted">ถ้วยจะขึ้นข้างชื่อของคุณในกระดานอันดับ</span></li>');
    if (stars.length) parts.push('<li><b>ได้ดาว ⭐ ' + (stars.length === 1 ? 'ชุดนี้' : stars.length + ' ชุด') + '</b><br><span class="muted">' +
      stars.map(function (b) { return esc(b.s.name + ' • ' + tParts(b.title).t); }).join('<br>') + '</span><br><span class="muted">ดาวจะขึ้นที่ชุดนั้นในหน้าแบบฝึกหัด</span></li>');
    var ov = document.createElement('div');
    ov.className = 'delov cel-box';
    ov.innerHTML = '<div class="delbox" role="dialog" aria-modal="true" aria-labelledby="rwtitle"><h2 id="rwtitle">รางวัลที่ได้รับ</h2><ul class="rwlist">' + parts.join('') + '</ul>' +
      '<div class="delact"><button type="button" class="btn alt" data-rwclose>ปิด</button></div></div>';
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
      '<button type="button" class="btn" data-celclose>ปิด</button></div>';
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
  function themeKey() { return 'theme'; } // เปิดครั้งแรกเป็นโหมดสว่างเสมอ
  function savedTheme() { var t = null; try { t = localStorage.getItem(themeKey()); } catch (e) {} return (t === 'dark' || t === 'light') ? t : null; }
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var b = document.getElementById('themebtn');
    if (b) {
      b.textContent = pmode() ? (t === 'dark' ? 'โหมดสว่าง' : 'โหมดมืด') : (t === 'dark' ? '☀️' : '🌙');
      b.setAttribute('aria-label', t === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด');
      b.title = b.getAttribute('aria-label');
    }
  }
  applyTheme(savedTheme() || 'light');
  (function () {
    var b = document.getElementById('themebtn');
    if (b) b.onclick = function () {
      var t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(themeKey(), t); } catch (e) {}
      applyTheme(t);
    };
  })();

  /* ---------- ปุ่มความเร็วเสียง ---------- */
  function speedShow() {
    var b = document.getElementById('speedbtn'); if (!b) return;
    var sp = SPEEDS[speedIdx()], word = sp.t.replace(/^\S+\s/, '');
    b.textContent = pmode() ? 'เสียง: ' + word : sp.t;
    b.title = 'ความเร็วเสียงอ่าน: ' + word + ' (กดเพื่อเปลี่ยน)'; b.setAttribute('aria-label', b.title);
  }
  (function () {
    var b = document.getElementById('speedbtn');
    if (!b) return;
    b.onclick = function () {
      var i = (speedIdx() + 1) % SPEEDS.length;
      try { localStorage.setItem('speechSpeed', String(i)); } catch (e) {}
      speedShow();
    };
    speedShow();
  })();


  /* ---------- แป้นรหัส 4 หลัก ----------
     opt = { title, sub, note, cancel (href), onPin(pin, ui) } ui.err(msg) ล้างช่องแล้วขึ้นข้อความ */
  var pinKeys = null;
  document.addEventListener('keydown', function (e) { if (pinKeys) pinKeys(e); });
  function pinPad(opt) {
    render('<div class="pm-pin"><h2>' + esc(opt.title) + '</h2>' + (opt.sub ? '<p class="sub">' + esc(opt.sub) + '</p>' : '') +
      '<div class="pinboxes"><span></span><span></span><span></span><span></span></div><p class="pinmsg" role="alert"></p>' +
      '<div class="pinpad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button class="pk" data-d="' + n + '">' + n + '</button>'; }).join('') +
      '<span></span><button class="pk" data-d="0">0</button><button class="pk alt" data-del aria-label="ลบ">ลบ</button></div>' +
      (opt.note ? '<p class="pinnote">' + esc(opt.note) + '</p>' : '') +
      '<div class="actions" style="justify-content:center"><a class="btn alt" href="' + (opt.cancel || '#/') + '" data-pcancel>ยกเลิก</a></div></div>');
    var pin = '', busy = false, root = app.querySelector('.pm-pin');
    function show() { root.querySelectorAll('.pinboxes span').forEach(function (b, i) { b.className = i < pin.length ? 'on' : ''; }); }
    var ui = { err: function (m) { busy = false; pin = ''; show(); root.querySelector('.pinmsg').textContent = m; root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); },
      wait: function (m) { root.querySelector('.pinmsg').textContent = m || 'กำลังตรวจ…'; } };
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
    pinPad({ title: title, sub: sub, cancel: cancel, note: 'จำรหัสนี้ไว้ ใช้ทุกครั้งที่เข้าเว็บ ลืมรหัสให้บอกครู/ผู้ปกครองล้างรหัสให้', onPin: function (p1) {
      pinPad({ title: 'ใส่รหัสเดิมอีกครั้ง', sub: 'เพื่อยืนยันว่าจำได้', cancel: cancel, onPin: function (p2, ui) {
        if (p2 !== p1) return newPin(title, 'รหัสสองครั้งไม่ตรงกัน ตั้งใหม่อีกครั้ง', cancel, done);
        done(p1, ui);
      } });
    } });
  }
  var NICK_RE = /^[A-Za-z]{2,12}$/;
  function netErr(ui) { ui.err('เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่'); }
  function afterLogin() { pinKeys = null; if (location.hash === '#/') route(); else location.hash = '#/'; }

  /* ---------- เข้าสู่ระบบ ---------- */
  function loginPage(msg) {
    setCrumbs([]);
    var last = lsGet('acp:lastNick', '');
    render('<div class="pm-auth"><section class="pm-hero"><div class="pm-hero-t"><h1>ACP-Tutor</h1><p class="sub">ฝึกทำแบบฝึกหัดทบทวนก่อนสอบ ป.1–ป.6</p></div>' + ART.hero() + '</section>' +
      '<form class="pm-panel pm-form" data-login><h2>เข้าสู่ระบบ</h2>' + (msg ? '<div class="notice">' + esc(msg) + '</div>' : '') +
      '<label>ชื่อเล่นภาษาอังกฤษ<input name="nick" autocomplete="username" autocapitalize="words" spellcheck="false" maxlength="12" value="' + esc(last) + '" placeholder="เช่น Pune" required></label>' +
      '<p class="fmsg" role="alert"></p><div class="actions"><button class="btn green" type="submit">ต่อไป</button></div>' +
      '<p class="sub">ยังไม่มีชื่อ? <a href="#/register">สมัครใหม่</a></p></form></div>');
    var f = app.querySelector('[data-login]');
    if (!last) try { f.nick.focus(); } catch (e) {}
    f.onsubmit = function (e) {
      e.preventDefault();
      var nick = f.nick.value.trim();
      if (!NICK_RE.test(nick)) { f.querySelector('.fmsg').textContent = 'ชื่อต้องเป็นตัวอักษรภาษาอังกฤษ A–Z 2–12 ตัว ไม่มีเว้นวรรค'; return; }
      askPin(nick);
    };
  }
  function askPin(nick) {
    pinPad({ title: 'รหัส 4 หลักของ ' + nick, cancel: '#/login', onPin: function (pin, ui) {
      pinHash(nick, pin).then(function (h) {
        return api('login', { nick: nick, pin: h }).then(function (r) {
          if (r.r === 'ok') { checked = true; setMe(r, h); return afterLogin(); }
          if (r.r === 'nouser') return loginPage('ไม่พบชื่อ ' + nick + ' ตรวจตัวสะกด หรือกดสมัครใหม่');
          if (r.r === 'nopin') { // ชื่อเดิมที่ยังไม่มีรหัส หรือผู้ดูแลล้างรหัสให้: ตั้งรหัสใหม่
            return pinPad({ title: 'ตั้งรหัสใหม่ของ ' + nick, sub: 'ชื่อนี้ยังไม่มีรหัส ใส่รหัสเดิมอีกครั้งเพื่อตั้งเป็นรหัสใหม่', cancel: '#/login', onPin: function (p2, ui2) {
              if (p2 !== pin) return ui2.err('รหัสไม่ตรงกับครั้งแรก ลองใหม่');
              api('setPin', { nick: nick, pin: h }).then(function (s) {
                if (s.r !== 'ok') return ui2.err('ตั้งรหัสไม่สำเร็จ ลองใหม่');
                return api('login', { nick: nick, pin: h }).then(function (r2) { if (r2.r !== 'ok') return ui2.err('เข้าไม่ได้ ลองใหม่'); checked = true; setMe(r2, h); afterLogin(); });
              }, function () { netErr(ui2); });
            } });
          }
          ui.err('รหัสไม่ถูก ลองใหม่');
        });
      }).catch(function () { netErr(ui); });
    } });
  }

  /* ---------- สมัครใหม่ / ยืนยันชั้นปีใหม่ ---------- */
  function gradeSel(val) {
    return '<select name="grade" required><option value="">เลือกชั้น</option>' + (CAT.grades || []).map(function (g) {
      return '<option value="' + esc(g.id) + '"' + (g.id === val ? ' selected' : '') + '>' + esc(g.name) + '</option>';
    }).join('') + '</select>';
  }
  function roomSel(val) {
    var o = '<select name="room" required><option value="">เลือกห้อง</option>';
    for (var i = 1; i <= 10; i++) o += '<option value="' + i + '"' + (Number(val) === i ? ' selected' : '') + '>ห้อง ' + i + '</option>';
    return o + '</select>';
  }
  var RB_RE = /^[A-Za-z0-9_]{3,20}$/;
  var REG = null; // ค่าที่กรอกค้างไว้ ตอนกลับมาแก้
  function registerPage(msg) {
    setCrumbs([{ label: 'เข้าสู่ระบบ', href: '#/login' }, { label: 'สมัครใหม่' }]);
    var v = REG || {};
    render('<form class="pm-panel pm-form" data-reg><h2>สมัครใหม่</h2>' + (msg ? '<div class="notice">' + esc(msg) + '</div>' : '') +
      '<label>ชื่อเล่นภาษาอังกฤษ (ใช้เข้าเว็บ และขึ้นในกระดานอันดับ)<input name="nick" maxlength="12" autocapitalize="words" spellcheck="false" value="' + esc(v.nick || '') + '" placeholder="A–Z 2–12 ตัว" required></label>' +
      '<label>ชื่อจริง (เห็นเฉพาะผู้ดูแล)<input name="real" maxlength="60" value="' + esc(v.real || '') + '" placeholder="ชื่อ นามสกุล" required></label>' +
      '<div class="row2"><label>ชั้น' + gradeSel(v.grade) + '</label><label>ห้อง' + roomSel(v.room) + '</label></div>' +
      '<label>ชื่อใน Roblox (ไม่ใส่ก็ได้)<input name="rb" maxlength="20" spellcheck="false" value="' + esc(v.rb || '') + '" placeholder="เช่น Pune_2018"></label>' +
      '<p class="fmsg" role="alert"></p><div class="actions"><button class="btn green" type="submit">ต่อไป: ตั้งรหัส 4 หลัก</button><a class="btn alt" href="#/login">ยกเลิก</a></div></form>');
    var f = app.querySelector('[data-reg]');
    f.onsubmit = function (e) {
      e.preventDefault();
      var r = { nick: f.nick.value.trim(), real: f.real.value.trim(), grade: f.grade.value, room: f.room.value, rb: f.rb.value.trim().replace(/^@+/, '') };
      var bad = !NICK_RE.test(r.nick) ? 'ชื่อเล่นต้องเป็นตัวอักษรภาษาอังกฤษ A–Z 2–12 ตัว ไม่มีเว้นวรรค' : r.nick.toLowerCase() === 'pyte' ? 'ชื่อนี้ใช้ไม่ได้ ลองชื่ออื่น' :
        !r.real ? 'ใส่ชื่อจริงด้วย' : !r.grade || !r.room ? 'เลือกชั้นและห้อง' : r.rb && !RB_RE.test(r.rb) ? 'ชื่อ Roblox ใช้ได้เฉพาะ A–Z ตัวเลข และ _ ยาว 3–20 ตัว' : '';
      if (bad) { f.querySelector('.fmsg').textContent = bad; return; }
      REG = r;
      newPin('ตั้งรหัส 4 หลักของ ' + r.nick, '', '#/register', function (pin, ui) {
        pinHash(r.nick, pin).then(function (h) {
          return api('register', { nick: r.nick, pin: h, real: r.real, grade: r.grade, room: r.room, rb: r.rb }).then(function (res) {
            if (res.r === 'ok') { REG = null; checked = true; setMe(res, h); return afterLogin(); }
            registerPage(res.r === 'exists' ? 'มีคนใช้ชื่อ ' + r.nick + ' แล้ว ลองชื่ออื่น (ถ้าเป็นชื่อของคุณ ให้กลับไปเข้าสู่ระบบ)' : res.r === 'reserved' ? 'ชื่อนี้ใช้ไม่ได้ ลองชื่ออื่น' : 'ข้อมูลไม่ครบหรือไม่ถูกต้อง ตรวจอีกครั้ง');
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
    render('<form class="pm-panel pm-form" data-wel><h2>สวัสดี ' + esc(me.nick) + '</h2>' +
      (me.needEnroll ? '<p class="sub">ปีการศึกษา ' + me.year + ' เรียนชั้นไหน ห้องอะไร</p>' + (me.lastGrade ? '<p class="sub">ปีที่แล้ว: ' + esc(classText(me.lastGrade)) + '</p>' : '') +
        '<div class="row2"><label>ชั้น' + gradeSel(g) + '</label><label>ห้อง' + roomSel(me.room) + '</label></div>' : '') +
      (me.needReal ? '<label>ชื่อจริง (เห็นเฉพาะผู้ดูแล)<input name="real" maxlength="60" placeholder="ชื่อ นามสกุล" required></label>' : '') +
      '<p class="fmsg" role="alert"></p><div class="actions"><button class="btn green" type="submit">บันทึก</button><button class="btn alt" type="button" data-out>ไม่ใช่ฉัน</button></div></form>');
    var f = app.querySelector('[data-wel]');
    f.querySelector('[data-out]').onclick = logout;
    f.onsubmit = function (e) {
      e.preventDefault();
      var q = {};
      if (me.needEnroll) { q.grade = f.grade.value; q.room = f.room.value; if (!q.grade || !q.room) { f.querySelector('.fmsg').textContent = 'เลือกชั้นและห้อง'; return; } }
      if (me.needReal) { q.real = f.real.value.trim(); if (!q.real) { f.querySelector('.fmsg').textContent = 'ใส่ชื่อจริงด้วย'; return; } }
      f.querySelector('.fmsg').textContent = 'กำลังบันทึก…';
      api('profile', withAuth(q)).then(function (r) {
        if (r.r !== 'ok') { f.querySelector('.fmsg').textContent = 'บันทึกไม่สำเร็จ ตรวจข้อมูลแล้วลองใหม่'; return; }
        setMe(r); lsSet(lvlKey(), null); afterLogin();
      }, function () { f.querySelector('.fmsg').textContent = 'เชื่อมต่อไม่ได้ ลองใหม่'; });
    };
  }


  /* ---------- หน้าแรก ---------- */
  var VIP = '<span class="vipb" title="เฉพาะสมาชิก VIP">👑</span>';
  function headHtml(ctx) {
    var cls = me.grade ? classText(me.grade, me.room) : '';
    return '<div class="pm-head"><div><div class="pm-name">' + esc(me.nick) + (cls ? ' <span class="pm-cls">' + esc(cls) + '</span>' : '') + '</div>' +
      (ctx && !ctx.none ? '<div class="sub">' + esc(ctx.g.name + ' • ' + ctx.p.name) + '</div>' : '') + '</div>' +
      '<div class="pm-hbtn">' + (isAdmin() ? '<a class="btn small alt" href="#/admin" title="ผู้ดูแล">⚙️ ผู้ดูแล</a>' : '') +
      '<a class="btn small alt" href="#/me">ข้อมูลของฉัน</a></div></div>';
  }
  function levelBar(ctx) {
    var mine = me.grade && ctx.g.id === me.grade;
    return '<div class="pm-level"><span>' + (mine ? 'ชั้นของฉัน' : 'กำลังดู') + ': <b>' + esc(ctx.g.name) + '</b> • ' + esc(ctx.p.name) + '</span>' +
      '<a class="btn small alt" href="#/level">เปลี่ยนระดับ</a></div>';
  }
  function countdownHtml(ctx) {
    var n = nextExam(ctx); if (!n) return '';
    var when = n.days === 0 ? 'วันนี้' : n.days === 1 ? 'พรุ่งนี้' : 'อีก ' + n.days + ' วัน';
    return '<div class="pm-count"' + scStyle(n.s) + '><b>' + esc(when) + '</b> สอบ ' + esc(n.s.name) + ' • ' + esc(thDate(n.x.date)) + (n.x.time ? ' ' + esc(n.x.time) + ' น.' : '') + '</div>';
  }
  function homePage() {
    setCrumbs([]);
    loading();
    var hash = location.hash;
    curCtx().then(function (ctx) {
      if (location.hash !== hash) return;
      if (!ctx || ctx.none) {
        return render('<div class="pm-home">' + headHtml(null) + '<div class="notice">ยังไม่มีเนื้อหาของ ' + esc(ctx ? ctx.g.name : 'ชั้นนี้') + ' เลือกดูชั้นอื่นได้</div>' +
          '<div class="actions"><a class="btn" href="#/level">เปลี่ยนระดับ</a></div>' + vipCards() + '</div>');
      }
      var subs = orderedSubjects(ctx).filter(function (s) { return prBoards(s).length; });
      var exAt = {}; (ctx.ex || []).forEach(function (x) { exAt[x.subject] = x; });
      var btns = subs.map(function (s) {
        var x = exAt[s.id];
        return '<a class="pm-sbtn" href="#/s/' + s.id + '"' + scStyle(s) + '>' + sjName(s) +
          (x ? '<small>สอบ ' + esc(thDate(x.date)) + (x.time ? ' ' + esc(x.time) : '') + '</small>' : '') + '</a>';
      }).join('');
      var lessons = isVip() && (ctx.d.subjects || []).some(function (s) { return (s.chapters || []).some(function (c) { return !c.level2; }) || (s.slides || []).length; })
        ? '<a class="pm-card pm-big" href="#/lessons"><h2>บทเรียน</h2><p class="sub">สไลด์ อธิบาย สรุป และเกมในบท ของ ' + esc(ctx.g.name + ' ' + ctx.p.name) + '</p></a>' : '';
      render('<div class="pm-home">' + headHtml(ctx) + levelBar(ctx) + countdownHtml(ctx) + lessons +
        '<section class="pm-panel"><h2>ฝึกทำแบบฝึกหัด</h2>' + (ctx.d.notice ? '<div class="notice">' + rich(ctx.d.notice) + '</div>' : '') +
        (btns ? '<div class="pm-sbtns">' + btns + '</div>' : '<p class="sub">ช่วงนี้ยังไม่มีแบบฝึกหัด</p>') +
        '<div class="actions">' + (isVip() ? '<a class="btn alt" href="#/weak">ทบทวนข้อที่เคยทำผิด ' + VIP + '</a>' : '') +
        '<a class="btn alt" href="#/board">🏆 กระดานอันดับ</a><a class="btn alt" href="#/roblox">เพื่อน Roblox</a></div></section>' + vipCards() + '</div>');
    }).catch(failed);
  }
  function vipCards() {
    if (!isVip() || !(CAT.games || []).length) return '';
    return '<a class="pm-card pm-big" href="#/games"><h2>เกม ' + VIP + '</h2><p class="sub">' + esc((CAT.games || []).map(function (g) { return g.name; }).slice(0, 4).join(' • ')) + '</p></a>';
  }

  /* ---------- เปลี่ยนระดับ (เฉพาะชั้น/ช่วงที่มีเนื้อหา) ---------- */
  function levelPage() {
    setCrumbs([{ label: 'หน้าแรก', href: '#/' }, { label: 'เปลี่ยนระดับ' }]);
    loading();
    examsFile().then(function (ex) {
      var L = level(ex), gs = contentGrades();
      render('<div class="pm-home"><h1>เปลี่ยนระดับ</h1><p class="sub">เลือกชั้นและช่วงสอบที่จะฝึก คะแนนแยกตามชั้นและช่วงสอบ</p>' +
        (me.grade ? '<div class="actions"><button class="btn green" data-mine>กลับไปชั้นของฉัน (' + esc(gradeOf(me.grade).name) + ')</button></div>' : '') +
        gs.map(function (g) {
          var G = gradeOf(g);
          return '<section class="pm-panel"><h2>' + esc(G.icon ? G.icon + ' ' : '') + esc(G.name) + '</h2><div class="pm-sbtns">' + contentPeriods(g).map(function (p) {
            var P = periodOf(p), on = L.g === g && L.p === p;
            return '<button class="pm-sbtn' + (on ? ' on' : '') + '" data-lv="' + g + '|' + p + '"' + scStyle({ color: G.color }) + '><span>' + esc(P.name) + '</span>' + (on ? '<small>กำลังดู</small>' : '') + '</button>';
          }).join('') + '</div></section>';
        }).join('') + '</div>');
      app.querySelectorAll('[data-lv]').forEach(function (b) {
        b.onclick = function () { var v = b.getAttribute('data-lv').split('|'); lsSet(lvlKey(), { y: acadYear(), g: v[0], p: v[1] }); location.hash = '#/'; };
      });
      var m = app.querySelector('[data-mine]'); if (m) m.onclick = function () { lsSet(lvlKey(), null); location.hash = '#/'; };
    }).catch(failed);
  }

  /* ---------- หน้าวิชา: รายการแบบฝึกหัด ---------- */
  function subjectPage(ctx, s) {
    setCrumbs(crumbsFor(ctx, null, [{ label: s.name }]));
    var hash = location.hash, mine = String(kid()).toLowerCase();
    render('<div class="pm-home"><p class="sub">กำลังโหลดคะแนน…</p></div>');
    sheetRows(ctx).then(function (rows) {
      if (location.hash !== hash || quiz) return;
      var T = prTable(ctx, rows, { subs: [s] }), bs = T.boards;
      var done = bs.filter(function (b) { return b.kids[mine]; }).length;
      var list = bs.map(function (b) {
        var e = b.kids[mine], L = isVip() && lastOf(ctx.g.id, ctx.p.id, b.id);
        var star = e && e.score >= e.total ? '<span class="pm-star" title="ได้ดาว 100%">⭐</span> ' : '';
        var cst = e ? '<span class="pm-cst">' + stamp(e) + '</span>' : '';
        if (needRedo(b.id, e && e.last)) cst = '<span class="pm-cst">' + (e ? stamp(e) : '') + '<span class="pm-upd">อัปเดตแบบฝึกหัด</span></span>';
        return '<div class="pm-row' + (b.exam || b.lv2 ? ' exam' : '') + '"><a href="' + b.href + '"><span class="t">' + star + tHtml(b.title, b.topics) + cst + '</span><span class="n">' + b.total + ' ข้อ</span></a>' +
          '<span class="sc">' + (e ? e.score + '/' + e.total : '–') + miniBar(e && e.pct) + '</span>' +
          (L ? '<a class="lastl" href="' + b.href + '/last" title="ดูผลครั้งล่าสุด">ผลล่าสุด</a>' : '<span class="lastl"></span>') + '</div>';
      }).join('');
      render('<div class="pm-home"><section class="pm-card pm-scard"' + scStyle(s) + '><header class="pm-sh"><div><h3>' + sjName(s) + '</h3><span class="pm-sn">ทำแล้ว ' + done + '/' + bs.length + ' ชุด • ' + esc(ctx.g.name + ' ' + ctx.p.name) + '</span></div>' + ART.art(s.id) + '</header>' + list + '</section>' +
        '<p class="sub">ตัวเลขด้านขวาคือคะแนนดีที่สุด (นับเฉพาะรอบที่ทำครบทั้งชุด) • เกณฑ์ผ่าน 70%</p>' +
        '<div class="actions">' + (isVip() ? '<a class="btn alt" href="#/weak/' + s.id + '">ทบทวนข้อที่เคยทำผิด ' + VIP + '</a>' : '') +
        (isVip() && (s.chapters || []).some(function (c) { return !c.level2; }) ? '<a class="btn alt" href="#/lessons/' + s.id + '">บทเรียน ' + esc(s.name) + '</a>' : '') +
        '<a class="btn alt" href="#/board/' + s.id + '">กระดานอันดับวิชานี้</a><a class="btn alt" href="#/">กลับหน้าแรก</a></div></div>');
      prCelebrate(prTable(ctx, rows), kid(), ctx);
    });
  }

  /* ---------- กระดานอันดับ (ชื่อเล่นเท่านั้น) ---------- */
  var prTab = '';
  function prChapHtml(T) {
    if (!T.subs.some(function (s) { return s.id === prTab; })) prTab = T.subs[0] ? T.subs[0].id : '';
    var stabs = '<div class="actions small pm-stabs">' + T.subs.map(function (s) {
      return '<button class="btn small stab' + (s.id === prTab ? ' on' : ' alt') + '"' + scStyle(s) + ' data-ptab="' + esc(s.id) + '">' + sjName(s) + '</button>';
    }).join('') + '</div>';
    var boards = T.boards.filter(function (b) { return b.s.id === prTab; }).map(function (b) { return prBoardHtml(b, T); }).join('');
    return '<div class="pm-chap"><h2>อันดับรายชุด</h2>' + stabs + '<div class="pm-cards">' + boards + '</div></div>';
  }
  function prChapWire(T) {
    app.querySelectorAll('[data-ptab]').forEach(function (b) {
      b.onclick = function () {
        prTab = b.getAttribute('data-ptab');
        var box = app.querySelector('.pm-chap'); if (!box) return;
        var tmp = document.createElement('div'); tmp.innerHTML = prChapHtml(T);
        box.replaceWith(tmp.querySelector('.pm-chap'));
        prChapWire(T);
      };
    });
  }
  function boardPage(ctx, sid) {
    if (sid) prTab = sid;
    setCrumbs(crumbsFor(ctx, null, [{ label: 'กระดานอันดับ' }]));
    var hash = location.hash;
    render('<div class="pm-home"><h1>กระดานอันดับ</h1><p class="sub">กำลังโหลด…</p></div>');
    sheetRows(ctx).then(function (rows) {
      if (location.hash !== hash) return;
      var T = prTable(ctx, rows);
      render('<div class="pm-home"><h1>กระดานอันดับ</h1><p class="sub">' + esc(ctx.g.name + ' • ' + ctx.p.name) + ' • ปีการศึกษา ' + ctx.y + '</p>' +
        '<section class="pm-panel"><h2>อันดับรวม ' + T.subs.length + ' วิชา</h2>' + prOverallHtml(T) + '</section>' + prChapHtml(T) +
        '<p class="sub">ใช้คะแนนดีที่สุดของรอบที่ทำครบทั้งชุด ไม่นับรอบทำเฉพาะข้อที่ผิด คะแนนเท่ากันได้อันดับเดียวกัน 🏆 = ผ่าน 70% ครบทุกชุด</p></div>');
      prChapWire(T);
    });
  }

  /* ---------- ทบทวนข้อที่เคยทำผิด (VIP) ---------- */
  function weakPage(ctx) {
    setCrumbs(crumbsFor(ctx, null, [{ label: 'ทบทวนข้อที่เคยทำผิด' }]));
    var hash = location.hash, subs = prSubjects(ctx);
    render('<div class="pm-home"><h1>ทบทวนข้อที่เคยทำผิด</h1><p class="sub">กำลังรวบรวมข้อที่เคยผิด…</p></div>');
    Promise.all(subs.map(function (s) { return weakPool(ctx, s); })).then(function (pools) {
      if (location.hash !== hash) return;
      var rows = subs.map(function (s, i) {
        var pool = pools[i], n = pool.reduce(function (a, b) { return a + b.qi.length; }, 0), chs = pool.filter(function (b) { return b.qi.length; }).length;
        return '<div class="pm-row pm-wrow"' + scStyle(s) + '><span class="t"><b>' + sjName(s) + '</b><br><span class="muted">' +
          (n ? 'ข้อที่เคยผิด ' + n + ' ข้อ จาก ' + chs + ' ชุด' : pool.length ? 'ยังไม่มีข้อที่ผิด' : 'ยังไม่ได้ทำชุดไหนครบ') + '</span></span>' +
          (n ? '<a class="btn small" href="#/weak/' + s.id + '">เริ่มฝึก</a>' : '') + '</div>';
      }).join('');
      render('<div class="pm-home"><h1>ทบทวนข้อที่เคยทำผิด</h1><div class="notice">' + esc(WEAK_NOTE) + '</div><section class="pm-card">' + rows + '</section></div>');
    });
  }
  function weakGo(ctx, s) {
    var hash = location.hash;
    loading('กำลังรวบรวมข้อที่เคยผิด…');
    weakPool(ctx, s).then(function (pool) {
      if (location.hash !== hash) return;
      if (!pool.some(function (b) { return b.qi.length; })) {
        setCrumbs(crumbsFor(ctx, null, [{ label: 'ทบทวนข้อที่เคยทำผิด', href: '#/weak' }, { label: s.name }]));
        return render('<div class="qintro"><h2>ยังไม่มีข้อที่เคยผิดใน ' + esc(s.name) + '</h2><p class="sub">' + esc(WEAK_NOTE) + '</p><a class="btn" href="#/weak">กลับ</a></div>');
      }
      startQuiz(weakSource(ctx, s, pool));
    });
  }


  /* ---------- บทเรียน (VIP) ---------- */
  function lessonChapters(s) { return (s.chapters || []).filter(function (c) { return !c.level2; }); }
  function lessonsPage(ctx) {
    setCrumbs(crumbsFor(ctx, null, [{ label: 'บทเรียน' }]));
    var subs = orderedSubjects(ctx).filter(function (s) { return lessonChapters(s).length || (s.slides || []).length; });
    render('<div class="pm-home"><h1>บทเรียน</h1><p class="sub">' + esc(ctx.g.name + ' • ' + ctx.p.name) + '</p>' +
      (subs.length ? '<div class="pm-sbtns">' + subs.map(function (s) {
        return '<a class="pm-sbtn" href="#/lessons/' + s.id + '"' + scStyle(s) + '>' + sjName(s) + '<small>' + lessonChapters(s).length + ' บท' + ((s.slides || []).length ? ' • สไลด์' : '') + '</small></a>';
      }).join('') + '</div>' : '<p class="sub">ช่วงนี้ยังไม่มีบทเรียน</p>') + '</div>');
  }
  function lessonSubjectPage(ctx, s) {
    var base = '#/lessons/' + s.id;
    setCrumbs(crumbsFor(ctx, null, [{ label: 'บทเรียน', href: '#/lessons' }, { label: s.name }]));
    var tiles = lessonChapters(s).map(function (c, i) {
      var sc = getScore(ctx.g.id, ctx.p.id, s.id + '/' + c.id);
      return '<a class="tile" href="' + base + '/c/' + c.id + '"' + scStyle(s) + (i ? '' : ' data-autofocus') + '>' +
        '<span class="big">' + esc(c.icon || s.icon || '') + '</span><span class="name">' + esc(c.title) + '</span>' + (c.topics ? '<span class="topics">' + esc(c.topics) + '</span>' : '') +
        '<span class="meta">แบบฝึกหัด ' + (c.quiz || []).length + ' ข้อ' + (sc ? ' • ดีที่สุด ' + sc.best + '/' + sc.total : '') + '</span></a>';
    }).join('');
    var extra = ((s.slides || []).length ? '<a class="tile"' + scStyle(s) + ' href="' + base + '/slides"><span class="big">🎞️</span><span class="name">สไลด์ทั้งวิชา</span><span class="meta">' + s.slides.length + ' ชุด</span></a>' : '') +
      (s.tools || []).map(function (t) { return '<a class="tile"' + scStyle(s) + ' href="' + esc(t.href) + '"><span class="big">' + esc(t.icon || '🧩') + '</span><span class="name">' + esc(t.name) + '</span>' + (t.desc ? '<span class="meta">' + esc(t.desc) + '</span>' : '') + '</a>'; }).join('');
    var links = (s.links || []).map(function (l) { return '<a class="btn alt" href="' + esc(l.href) + '">' + esc(l.label) + '</a>'; }).join('');
    render('<h1>' + esc(s.icon || '') + ' ' + esc(s.name) + '</h1>' + (s.scope ? '<p class="sub">' + rich(s.scope) + '</p>' : '') +
      (s.notice ? '<div class="notice">' + rich(s.notice) + '</div>' : '') +
      (extra ? '<div class="grid">' + extra + '</div>' : '') + (tiles ? '<h2>เลือกบท</h2><div class="grid">' + tiles + '</div>' : '') +
      '<div class="actions">' + links + '<a class="btn" href="#/s/' + s.id + '">ไปทำแบบฝึกหัด ' + esc(s.name) + '</a><a class="btn alt" href="#/lessons">เลือกวิชาอื่น</a></div>');
  }
  function lessonSlidesPage(ctx, s) {
    setCrumbs(crumbsFor(ctx, null, [{ label: 'บทเรียน', href: '#/lessons' }, { label: s.name, href: '#/lessons/' + s.id }, { label: 'สไลด์' }]));
    render('<h1>สไลด์ ' + esc(s.name) + '</h1>' + slidesHtml(s) + '<div class="actions"><a class="btn alt" href="#/lessons/' + s.id + '">รายชื่อบท</a></div>');
    bindSlides(s);
  }

  /* ---------- เกม (VIP) ---------- */
  function gamesList() { return (CAT.games || []).filter(function (g) { return !g.vip || isVip(); }); }
  function gamesPage() {
    setCrumbs([{ label: 'หน้าแรก', href: '#/' }, { label: 'เกม' }]);
    render('<div class="pm-home"><h1>เกม</h1><div class="grid">' + gamesList().map(function (g) {
      return '<a class="tile" href="' + esc(g.href) + '"><span class="big">' + esc(g.icon || '🎮') + '</span><span class="name">' + esc(g.name) + '</span>' + (g.desc ? '<span class="meta">' + esc(g.desc) + '</span>' : '') + '</a>';
    }).join('') + '</div></div>');
  }
  function gameBar(id) {
    var others = gamesList().filter(function (g) { return g.href !== '#/game/' + id; });
    return '<div class="gamebar"><a class="btn alt gb-back" href="#/games">↩ กลับหน้าเกม</a>' + (others.length ? '<details class="gb-more"><summary>เกมอื่นๆ</summary><div class="chips">' +
      others.map(function (g) { return '<a class="chip" href="' + esc(g.href) + '">' + esc((g.icon ? g.icon + ' ' : '') + g.name) + '</a>'; }).join('') + '</div></details>' : '') + '</div>';
  }
  function gamePage(id) {
    var gm = window.Games && window.Games[id];
    if (!gm) return notFound();
    var info = (CAT.games || []).filter(function (g) { return g.href === '#/game/' + id; })[0];
    setCrumbs([{ label: 'หน้าแรก', href: '#/' }, { label: 'เกม', href: '#/games' }, { label: (info && info.name) || gm.label || 'เกม' }]);
    gm(app, { esc: esc, speak: speak, render: function (html) { render(gameBar(id) + html); } });
  }

  /* ---------- ข้อมูลของฉัน ---------- */
  function mePage(msg) {
    setCrumbs([{ label: 'หน้าแรก', href: '#/' }, { label: 'ข้อมูลของฉัน' }]);
    render('<div class="pm-home"><h1>ข้อมูลของฉัน</h1>' + (msg ? '<div class="notice">' + esc(msg) + '</div>' : '') +
      '<form class="pm-panel pm-form" data-prof><h2>' + esc(me.nick) + (isVip() ? ' ' + VIP : '') + '</h2>' +
      (isAdmin() ? '' : '<label>ชื่อจริง (เห็นเฉพาะผู้ดูแล)<input name="real" maxlength="60" value="' + esc(me.real) + '"></label>' +
        '<div class="row2"><label>ชั้น (ปี ' + me.year + ')' + gradeSel(me.grade) + '</label><label>ห้อง' + roomSel(me.room) + '</label></div>') +
      '<label>ชื่อใน Roblox (เว้นว่าง = ไม่แสดง)<input name="rb" maxlength="20" spellcheck="false" value="' + esc(me.rb) + '"></label>' +
      '<p class="fmsg" role="alert"></p><div class="actions"><button class="btn green" type="submit">บันทึก</button></div></form>' +
      (isAdmin() ? '' : '<section class="pm-panel"><h2>เปลี่ยนชื่อเล่น</h2><p class="sub">คะแนนเดิมย้ายตามไปด้วย ต้องใส่รหัส 4 หลักใหม่ (ใช้รหัสเดิมก็ได้)</p>' +
        '<form class="pm-form" data-ren><label>ชื่อใหม่<input name="to" maxlength="12" spellcheck="false" placeholder="A–Z 2–12 ตัว"></label><p class="fmsg" role="alert"></p>' +
        '<div class="actions"><button class="btn" type="submit">ต่อไป</button></div></form></section>') +
      '<div class="actions"><button class="btn alt" data-out>ออกจากระบบ</button>' + (isAdmin() ? '' : '<button class="btn alt danger" data-del>ลบชื่อของฉัน</button>') + '</div></div>');
    var f = app.querySelector('[data-prof]');
    f.onsubmit = function (e) {
      e.preventDefault();
      var q = { rb: f.rb.value.trim().replace(/^@+/, '') };
      if (q.rb && !RB_RE.test(q.rb)) { f.querySelector('.fmsg').textContent = 'ชื่อ Roblox ใช้ได้เฉพาะ A–Z ตัวเลข และ _ ยาว 3–20 ตัว'; return; }
      if (!isAdmin()) {
        q.real = f.real.value.trim(); q.grade = f.grade.value; q.room = f.room.value;
        if (!q.real || !q.grade || !q.room) { f.querySelector('.fmsg').textContent = 'ใส่ชื่อจริง ชั้น และห้องให้ครบ'; return; }
      }
      f.querySelector('.fmsg').textContent = 'กำลังบันทึก…';
      api('profile', withAuth(q)).then(function (r) {
        if (r.r !== 'ok') { f.querySelector('.fmsg').textContent = 'บันทึกไม่สำเร็จ ตรวจข้อมูลแล้วลองใหม่'; return; }
        var gChanged = r.grade !== me.grade; setMe(r); if (gChanged) lsSet(lvlKey(), null);
        mePage('บันทึกแล้ว');
      }, function () { f.querySelector('.fmsg').textContent = 'เชื่อมต่อไม่ได้ ลองใหม่'; });
    };
    var ren = app.querySelector('[data-ren]');
    if (ren) ren.onsubmit = function (e) {
      e.preventDefault();
      var to = ren.to.value.trim();
      if (!NICK_RE.test(to)) { ren.querySelector('.fmsg').textContent = 'ชื่อต้องเป็นตัวอักษรภาษาอังกฤษ A–Z 2–12 ตัว'; return; }
      newPin('รหัส 4 หลักสำหรับชื่อ ' + to, '', '#/me', function (pin, ui) {
        pinHash(to, pin).then(function (np) {
          return api('rename', withAuth({ to: to, npin: np })).then(function (r) {
            if (r.r === 'ok') { var oldLvl = lsGet(lvlKey(), null); setMe(r, np); lsSet(lvlKey(), oldLvl); scoreCache = {}; return mePage('เปลี่ยนชื่อเป็น ' + r.nick + ' แล้ว'); }
            mePage(r.r === 'exists' ? 'มีคนใช้ชื่อ ' + to + ' แล้ว' : 'เปลี่ยนชื่อไม่สำเร็จ');
          });
        }).catch(function () { netErr(ui); });
      });
    };
    app.querySelector('[data-out]').onclick = logout;
    var del = app.querySelector('[data-del]');
    if (del) del.onclick = function () {
      if (!confirm('ลบชื่อ ' + me.nick + ' ออกจากเว็บ? ชื่อจะหายจากกระดานอันดับ และต้องสมัครใหม่ถ้าจะใช้อีก')) return;
      api('deleteSelf', auth()).then(function (r) { if (r.r === 'ok') logout(); else alert('ลบไม่สำเร็จ'); }, function () { alert('เชื่อมต่อไม่ได้'); });
    };
  }

  /* ---------- เพื่อน Roblox (ผ่าน 20 ชุดในปีการศึกษานี้) ---------- */
  function robloxPage() {
    setCrumbs([{ label: 'หน้าแรก', href: '#/' }, { label: 'เพื่อน Roblox' }]);
    loading();
    var hash = location.hash;
    api('robloxList', auth()).then(function (r) {
      if (location.hash !== hash) return;
      if (r.r === 'locked') return render('<div class="qintro"><h2>เพื่อน Roblox</h2><p class="sub">ผ่าน (ได้ 70% ขึ้นไป) ครบ 20 ชุดในปีการศึกษานี้ จะเห็นชื่อ Roblox ของเพื่อนๆ</p>' +
        '<p><b>ตอนนี้ผ่านแล้ว ' + (r.n || 0) + '/20 ชุด</b></p><div class="actions" style="justify-content:center"><a class="btn" href="#/">ไปทำแบบฝึกหัด</a></div></div>');
      if (r.r !== 'ok') return failed(new Error('อ่านรายชื่อไม่ได้'));
      var list = (r.list || []).slice().sort(function (a, b) { return a.nick.toLowerCase() < b.nick.toLowerCase() ? -1 : 1; });
      render('<div class="pm-home"><h1>เพื่อน Roblox</h1><p class="sub">ชื่อของคุณ: ' + (r.me ? '<b>' + esc(r.me) + '</b>' : 'ยังไม่ได้ใส่') + ' • <a href="#/me">แก้ไข</a></p>' +
        (list.length ? '<div class="tablewrap"><table class="table"><tr><th>ชื่อเล่น</th><th>ชื่อใน Roblox</th></tr>' + list.map(function (x) {
          return '<tr><td>' + esc(x.nick) + '</td><td><b>' + esc(x.rb) + '</b></td></tr>';
        }).join('') + '</table></div>' : '<p class="sub">ยังไม่มีเพื่อนใส่ชื่อ Roblox</p>') + '</div>');
    }, failed);
  }

  /* ---------- ผู้ดูแล (Pyte) ---------- */
  function adminPage(msg) {
    setCrumbs([{ label: 'หน้าแรก', href: '#/' }, { label: 'ผู้ดูแล' }]);
    loading();
    var hash = location.hash;
    api('adminList', auth()).then(function (r) {
      if (location.hash !== hash) return;
      if (r.r !== 'ok') return failed(new Error('อ่านรายชื่อไม่ได้'));
      var list = r.list.slice().sort(function (a, b) { return (a.grade + a.room + a.nick.toLowerCase()) < (b.grade + b.room + b.nick.toLowerCase()) ? -1 : 1; });
      render('<div class="pm-home"><h1>ผู้ดูแล</h1><p class="sub">ปีการศึกษา ' + r.year + ' • ' + list.length + ' คน • ติ๊ก VIP = เห็นบทเรียน ทบทวนข้อผิด ผลล่าสุด และเกม</p>' +
        (msg ? '<div class="notice">' + esc(msg) + '</div>' : '') +
        '<label class="pm-filter">ค้นหา<input data-q placeholder="ชื่อเล่น หรือชื่อจริง"></label>' +
        '<div class="tablewrap"><table class="table pm-admin"><tr><th>ชื่อเล่น</th><th>ชื่อจริง</th><th>ชั้น/ห้อง</th><th>VIP</th><th></th></tr>' + list.map(function (k, i) {
          var adm = k.nick.toLowerCase() === 'pyte';
          return '<tr data-row="' + i + '" data-text="' + esc((k.nick + ' ' + k.real).toLowerCase()) + '"><td><b>' + esc(k.nick) + '</b>' + (k.hasPin ? '' : ' <small class="muted">(ยังไม่มีรหัส)</small>') +
            (k.rb ? '<br><small class="muted">Roblox: ' + esc(k.rb) + '</small>' : '') + '</td><td>' + esc(k.real) + '</td>' +
            '<td>' + (k.grade ? esc(classText(k.grade, k.room)) : '<small class="muted">ยังไม่ยืนยัน</small>') + '</td>' +
            '<td>' + (adm ? '–' : '<input type="checkbox" data-vip="' + i + '"' + (k.vip ? ' checked' : '') + ' aria-label="VIP ' + esc(k.nick) + '">') + '</td>' +
            '<td class="pm-acts">' + (adm ? '' : '<button class="btn small alt" data-cls="' + i + '">ชั้น/ห้อง</button>' + (k.hasPin ? '<button class="btn small alt" data-reset="' + i + '">ล้างรหัส</button>' : '') +
              '<button class="btn small alt danger" data-kdel="' + i + '">ลบ</button>') + '</td></tr>';
        }).join('') + '</table></div></div>');
      function act(a, k, extra, ok) {
        var q = withAuth({ who: k.nick }); for (var x in extra) q[x] = extra[x];
        return api(a, q).then(function (res) { if (res.r !== 'ok') throw new Error(res.r); if (ok) adminPage(ok); }).catch(function (e) { alert('ไม่สำเร็จ: ' + e.message); adminPage(); });
      }
      app.querySelector('[data-q]').oninput = function () {
        var v = this.value.trim().toLowerCase();
        app.querySelectorAll('[data-row]').forEach(function (tr) { tr.style.display = !v || tr.getAttribute('data-text').indexOf(v) >= 0 ? '' : 'none'; });
      };
      app.querySelectorAll('[data-vip]').forEach(function (b) {
        b.onchange = function () { var k = list[+b.getAttribute('data-vip')]; b.disabled = true; act('adminVip', k, { vip: b.checked ? '1' : '0' }).then(function () { b.disabled = false; }); };
      });
      app.querySelectorAll('[data-reset]').forEach(function (b) {
        b.onclick = function () { var k = list[+b.getAttribute('data-reset')]; if (confirm('ล้างรหัสของ ' + k.nick + '? เข้าครั้งถัดไปจะตั้งรหัสใหม่')) act('adminResetPin', k, {}, 'ล้างรหัสของ ' + k.nick + ' แล้ว'); };
      });
      app.querySelectorAll('[data-kdel]').forEach(function (b) {
        b.onclick = function () { var k = list[+b.getAttribute('data-kdel')]; if (confirm('ลบชื่อ ' + k.nick + '? คะแนนยังอยู่ในชีต แต่ชื่อจะหายจากกระดาน')) act('adminDelete', k, {}, 'ลบ ' + k.nick + ' แล้ว'); };
      });
      app.querySelectorAll('[data-cls]').forEach(function (b) {
        b.onclick = function () {
          var k = list[+b.getAttribute('data-cls')], g = prompt('ชั้นของ ' + k.nick + ' ปี ' + r.year + ' (เช่น p2)', k.grade || ''); if (g == null) return;
          var rm = prompt('ห้อง (1–10)', k.room || ''); if (rm == null) return;
          act('adminClass', k, { grade: g.trim().toLowerCase(), room: rm.trim() }, 'ตั้งชั้นของ ' + k.nick + ' แล้ว');
        };
      });
    }, failed);
  }

  /* ---------- เส้นทาง ----------
     ทุกหน้า (ยกเว้น login/register) ต้องเข้าสู่ระบบ · หน้า VIP ตรวจสิทธิ์ก่อนเปิดเสมอ คนที่ไม่ใช่ VIP กลับหน้าแรก */
  var VIP_ROUTES = { lessons: 1, weak: 1, games: 1, game: 1 };
  function route() {
    stopSpeech(); pinKeys = null;
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean), top = parts[0] || '';
    var inQuiz = top === 's' && parts.length >= 3 || top === 'weak' && parts.length === 2;
    if (!inQuiz) { quiz = null; clearNow(); }
    app.classList.toggle('gamemode', top === 'game');
    topBar();
    boot().then(checkMe).then(function () {
      topBar();
      if (top === 'register') return me ? location.replace('#/') : registerPage();
      if (top === 'login') return me ? location.replace('#/') : loginPage();
      if (!me) return location.replace('#/login');
      if ((me.needEnroll || me.needReal) && !isAdmin()) return welcomePage();
      if (VIP_ROUTES[top] && !isVip()) return location.replace('#/');
      if (parts[1] === 'last' || parts[3] === 'last') { if (!isVip()) return location.replace('#/' + parts.slice(0, parts.length - 1).join('/')); }
      if (top === 'admin') return isAdmin() ? adminPage() : location.replace('#/');
      if (top === 'me') return mePage();
      if (top === 'roblox') return robloxPage();
      if (top === 'level') return levelPage();
      if (top === 'games') return gamesPage();
      if (top === 'game') return gamePage(parts[1]);
      if (!top) return homePage();
      return curCtx().then(function (ctx) {
        if (!ctx || ctx.none) return location.replace('#/');
        if (top === 'board') return boardPage(ctx, parts[1]);
        if (top === 'weak') {
          if (!parts[1]) return weakPage(ctx);
          var ws = subjectOf(ctx, parts[1]); return ws ? weakGo(ctx, ws) : notFound();
        }
        if (top === 'lessons') {
          if (!parts[1]) return lessonsPage(ctx);
          var ls = subjectOf(ctx, parts[1]); if (!ls) return notFound();
          if (!parts[2]) return lessonSubjectPage(ctx, ls);
          if (parts[2] === 'slides') return lessonSlidesPage(ctx, ls);
          if (parts[2] === 'c' && chapterOf(ls, parts[3])) return chapterPage(ctx, ls.id, parts[3], parts[4]);
          return notFound();
        }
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
  // แถบบน: ชื่อคนที่เข้าอยู่ + ปุ่ม Roblox (ถ้ามี) — ปุ่มเสียงและโหมดมืดอยู่ใน index.html
  function topBar() {
    var kb = document.getElementById('kidbar');
    if (kb) kb.innerHTML = me ? '<a class="kidname" href="#/me" title="ข้อมูลของฉัน">' + esc(me.nick) + (isVip() ? ' ' + VIP : '') + '</a>' : '';
    var rb = document.getElementById('rbxbtn'); if (rb) { rb.hidden = !me; rb.onclick = function () { location.hash = '#/roblox'; }; }
  }
  window.addEventListener('hashchange', route);
  route();

})();
