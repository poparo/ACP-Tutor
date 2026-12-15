/* เว็บทบทวนบทเรียน — static SPA. เนื้อหาอยู่ใน data/*.json แก้ไฟล์ JSON ได้เลยโดยไม่ต้องแตะโค้ด */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var crumbs = document.getElementById('crumbs');
  var cache = {};
  var KEYS = ['ก', 'ข', 'ค', 'ง', 'จ'];
  var quiz = null; // current quiz state

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // allow **bold** in content
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }

  function load(path) {
    if (cache[path]) return Promise.resolve(cache[path]);
    // opened by double-click (file://): use the bundled copy in assets/data.js
    if (location.protocol === 'file:' && window.SITE_DATA && window.SITE_DATA[path]) {
      cache[path] = window.SITE_DATA[path];
      return Promise.resolve(cache[path]);
    }
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' ' + r.status);
      return r.json();
    }).then(function (j) { cache[path] = j; return j; });
  }

  function setCrumbs(list) {
    crumbs.innerHTML = list.map(function (c, i) {
      return (i ? '<span class="sep">›</span>' : '') + (c.href ? '<a href="' + c.href + '">' + esc(c.label) + '</a>' : '<span>' + esc(c.label) + '</span>');
    }).join('');
  }

  function render(html) {
    app.innerHTML = html;
    window.scrollTo(0, 0);
    var first = app.querySelector('[data-autofocus]') || app.querySelector('.tile,.btn,.choice');
    if (first && matchMedia('(min-width:1600px)').matches) first.focus();
  }

  function badge(status) {
    if (status === 'school') return '<span class="badge b-school">ตามโรงเรียน</span>';
    if (status === 'starter') return '<span class="badge b-starter">เนื้อหาตั้งต้น</span>';
    if (status === 'outline') return '<span class="badge b-empty">มีแค่หัวข้อ รอเนื้อหา</span>';
    return '<span class="badge b-empty">ยังไม่มีเนื้อหา</span>';
  }

  var CFG = window.SITE_CONFIG || { sheetUrl: '', defaultKids: [] };
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function kid() { return lsGet('kid', null); }
  function kids() {
    var extra = lsGet('kidsExtra', []);
    return (CFG.defaultKids || []).concat(extra);
  }
  function kidTh(en) { var k = kids().filter(function (x) { return x.en === en; })[0]; return k ? k.th : en; }
  function kidBar() {
    var el = document.getElementById('kidbar'); if (!el) return;
    var k = kid();
    el.innerHTML = k ? '<span>👦 ' + esc(kidTh(k)) + '</span> <button class="btn alt small" id="chgkid">เปลี่ยนคน</button>' : '';
    var b = document.getElementById('chgkid');
    if (b) b.onclick = function () { lsSet('kid', null); location.hash = '#/'; route(); };
  }
  function kidPicker() {
    setCrumbs([]);
    var list = kids().map(function (n) { return '<button class="tile" data-kid="' + esc(n.en) + '"><span class="big">🙂</span><span class="name">' + esc(n.th) + '</span><span class="meta">' + esc(n.en) + '</span></button>'; }).join('');
    render('<h1>ใครจะมาทบทวนบทเรียน?</h1><p class="sub">กดที่ชื่อของหนู</p><div class="grid">' + list +
      '<button class="tile" data-addkid><span class="big">➕</span><span class="name">เพิ่มชื่อ</span></button></div>');
    app.querySelectorAll('[data-kid]').forEach(function (b) { b.onclick = function () { lsSet('kid', b.getAttribute('data-kid')); kidBar(); route(); }; });
    app.querySelector('[data-addkid]').onclick = function () {
      var th = (prompt('ชื่อเล่นภาษาไทย') || '').trim().slice(0, 20);
      if (!th) return;
      var en = (prompt('ชื่อเล่นภาษาอังกฤษ (ใช้ในตารางคะแนน)') || th).trim().slice(0, 20);
      var ex = lsGet('kidsExtra', []);
      if (!kids().some(function (x) { return x.en === en; })) ex.push({ en: en, th: th });
      lsSet('kidsExtra', ex); lsSet('kid', en); kidBar(); route();
    };
  }
  function logResult(rec) {
    var h = lsGet('history', []); h.push(rec); if (h.length > 500) h = h.slice(-500); lsSet('history', h);
    if (!CFG.sheetUrl) return;
    try {
      fetch(CFG.sheetUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(rec) }).catch(function () {});
    } catch (e) {}
  }
  window.SiteLog = logResult; window.SiteKid = kid;

  function scoreKey(g, p, s) { return 'score:' + (kid() || '') + ':' + g + ':' + p + ':' + s; }
  function getScore(g, p, s) { try { return JSON.parse(localStorage.getItem(scoreKey(g, p, s))); } catch (e) { return null; } }
  function saveScore(g, p, s, right, total) {
    try {
      var old = getScore(g, p, s);
      var best = old && old.best > right ? old.best : right;
      localStorage.setItem(scoreKey(g, p, s), JSON.stringify({ last: right, best: best, total: total, at: Date.now() }));
    } catch (e) {}
  }

  function speak(text, lang) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = lang || 'th-TH';
    u.rate = 0.9;
    speechSynthesis.speak(u);
  }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- pages ---------- */
  function home(cat) {
    setCrumbs([]);
    var tiles = cat.grades.map(function (g) {
      var n = g.periods.filter(function (p) { return p.status === 'school' || p.status === 'starter'; }).length;
      return '<a class="tile" href="#/' + g.id + '" style="border-color:' + g.color + '">' +
        '<span class="big">' + g.icon + '</span><span class="name">' + esc(g.name) + '</span>' +
        '<span class="meta">' + (n ? 'มีเนื้อหา ' + n + ' จาก 4 ช่วงสอบ' : 'มีแค่หัวข้อ รอเนื้อหา') + '</span></a>';
    }).join('');
    var games = '<h2>🎮 เกมฝึก</h2><div class="grid"><a class="tile" href="#/game/hanyao" style="border-color:#2A9D8F"><span class="big">➗</span><span class="name">ฝึกหารยาว</span><span class="meta">ทำทีละขั้น ผลหารอยู่ด้านบน</span></a></div>';
    render('<h1>เลือกชั้นเรียน</h1><p class="sub">กดที่ชั้นของหนู แล้วเลือกช่วงสอบ</p><div class="grid">' + tiles + '</div>' + games);
  }

  function gradePage(cat, gid) {
    var g = cat.grades.filter(function (x) { return x.id === gid; })[0];
    if (!g) return notFound();
    setCrumbs([{ label: g.name }]);
    var tiles = g.periods.map(function (p) {
      var dis = p.status === 'empty';
      return '<' + (dis ? 'div' : 'a href="#/' + g.id + '/' + p.id + '"') + ' class="tile' + (dis ? ' disabled' : '') + '">' +
        '<span class="big">' + p.icon + '</span><span class="name">' + esc(p.name) + '</span>' +
        '<span class="meta">' + badge(p.status) + esc(p.note || '') + '</span></' + (dis ? 'div' : 'a') + '>';
    }).join('');
    render('<h1>' + g.icon + ' ' + esc(g.name) + '</h1><p class="sub">เลือกช่วงสอบ</p><div class="grid">' + tiles + '</div>');
  }

  function periodData(cat, gid, pid) {
    var g = cat.grades.filter(function (x) { return x.id === gid; })[0];
    var p = g && g.periods.filter(function (x) { return x.id === pid; })[0];
    if (!p || p.status === 'empty') return Promise.resolve(null);
    return load('data/' + gid + '/' + pid + '.json').then(function (d) { return { g: g, p: p, d: d }; });
  }

  function periodPage(ctx) {
    var g = ctx.g, p = ctx.p, d = ctx.d;
    setCrumbs([{ label: g.name, href: '#/' + g.id }, { label: p.name }]);
    var tiles = d.subjects.map(function (s) {
      var sc = getScore(g.id, p.id, s.id);
      var meta = s.quiz && s.quiz.length ? 'แบบฝึกหัด ' + s.quiz.length + ' ข้อ' : (p.status === 'outline' ? 'หัวข้อ ' + (s.topics || []).length + ' เรื่อง' : 'มีแต่สรุป');
      if (sc) meta += ' • ล่าสุด ' + sc.last + '/' + sc.total + (sc.best === sc.total ? ' ⭐' : '');
      return '<a class="tile" href="#/' + g.id + '/' + p.id + '/' + s.id + '" style="border-color:' + (s.color || '#ddd') + '">' +
        '<span class="big">' + s.icon + '</span><span class="name">' + esc(s.name) + '</span>' +
        '<span class="meta">' + (s.status ? badge(s.status) : '') + esc(meta) + '</span></a>';
    }).join('');
    var note = d.notice ? '<div class="notice">' + rich(d.notice) + '</div>' : '';
    render('<h1>' + esc(g.name) + ' ' + esc(p.name) + '</h1>' + note + '<p class="sub">เลือกวิชา</p><div class="grid">' + tiles + '</div>');
  }

  function subjectOf(ctx, sid) { return ctx.d.subjects.filter(function (s) { return s.id === sid; })[0]; }

  function topicHtml(t, color) {
    var h = '<section class="topic" style="--c:' + (color || '#4C6EF5') + '"><h3>' + rich(t.title) + '</h3>';
    if (t.points && t.points.length) h += '<ul>' + t.points.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul>';
    if (t.table) {
      h += '<table class="table"><tr>' + t.table.head.map(function (x) { return '<th>' + rich(x) + '</th>'; }).join('') + '</tr>' +
        t.table.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + rich(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    }
    if (t.tip) h += '<div class="tip">💡 ' + rich(t.tip) + '</div>';
    return h + '</section>';
  }

  function subjectPage(ctx, sid) {
    var s = subjectOf(ctx, sid); if (!s) return notFound();
    var g = ctx.g, p = ctx.p, base = '#/' + g.id + '/' + p.id + '/' + s.id;
    setCrumbs([{ label: g.name, href: '#/' + g.id }, { label: p.name, href: '#/' + g.id + '/' + p.id }, { label: s.name }]);
    var warn = (s.status === 'starter' || (!s.status && p.status === 'starter'))
      ? '<div class="notice">เนื้อหาตั้งต้นจากหลักสูตรแกนกลาง ยังไม่ใช่เนื้อหาสอบของโรงเรียน ควรเทียบกับหนังสือเรียนก่อนใช้</div>' : '';
    if (p.status === 'outline') warn = '<div class="notice">ตอนนี้มีแค่หัวข้อตามหลักสูตรแกนกลาง รอใส่เนื้อหาและแบบฝึกหัดเมื่อถึงชั้นนี้</div>';
    var links = (s.links || []).map(function (l) { return '<a class="btn" href="' + esc(l.href) + '">' + esc(l.label) + '</a>'; }).join('');
    var quizBtn = s.quiz && s.quiz.length ? '<a class="btn green" href="' + base + '/quiz" data-autofocus>✏️ ทำแบบฝึกหัด ' + s.quiz.length + ' ข้อ</a>' : '';
    render('<h1>' + s.icon + ' ' + esc(s.name) + '</h1>' + (s.scope ? '<p class="sub">' + rich(s.scope) + '</p>' : '') + warn +
      '<div class="actions">' + quizBtn + links + '</div>' +
      (s.topics || []).map(function (t) { return topicHtml(t, s.color); }).join('') +
      '<div class="actions">' + quizBtn + '<a class="btn alt" href="#/' + g.id + '/' + p.id + '">↩ เลือกวิชาอื่น</a></div>');
  }

  /* ---------- quiz ---------- */
  function startQuiz(ctx, sid, onlyIdx) {
    var s = subjectOf(ctx, sid); if (!s || !s.quiz) return notFound();
    var idx = onlyIdx || shuffle(s.quiz.map(function (_, i) { return i; }));
    quiz = {
      ctx: ctx, s: s, cur: 0, retry: !!onlyIdx,
      items: idx.map(function (i) {
        var q = s.quiz[i];
        var order = shuffle(q.choices.map(function (_, k) { return k; }));
        return { qi: i, order: order, pick: null };
      })
    };
    drawQuestion();
  }

  function drawQuestion() {
    var ctx = quiz.ctx, s = quiz.s, g = ctx.g, p = ctx.p;
    setCrumbs([{ label: g.name, href: '#/' + g.id }, { label: p.name, href: '#/' + g.id + '/' + p.id }, { label: s.name, href: '#/' + g.id + '/' + p.id + '/' + s.id }, { label: 'แบบฝึกหัด' }]);
    var it = quiz.items[quiz.cur], q = s.quiz[it.qi], n = quiz.items.length;
    var answered = quiz.items.filter(function (x) { return x.pick !== null; }).length;
    var dots = quiz.items.map(function (x, i) {
      return '<button class="dot' + (x.pick !== null ? ' answered' : '') + (i === quiz.cur ? ' current' : '') + '" data-go="' + i + '" aria-label="ข้อ ' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('');
    var longest = Math.max.apply(null, q.choices.map(function (c) { return String(c).length; }));
    var ch = it.order.map(function (k, j) {
      return '<button class="choice' + (it.pick === k ? ' sel' : '') + '" data-pick="' + k + '"><span class="k">' + KEYS[j] + '</span><span>' + rich(q.choices[k]) + '</span></button>';
    }).join('');
    var last = quiz.cur === n - 1;
    var spoken = q.q + ' ' + it.order.map(function (k, j) { return KEYS[j] + ' ' + q.choices[k]; }).join(' ');
    render('<div class="qhead"><h1>✏️ ' + esc(s.name) + (quiz.retry ? ' (ทำข้อที่ผิดอีกครั้ง)' : '') + '</h1><span>ตอบแล้ว ' + answered + '/' + n + '</span></div>' +
      '<div class="dots">' + dots + '</div>' +
      '<div class="qcard"><div class="qhead"><b>ข้อ ' + (quiz.cur + 1) + '</b><button class="speak" data-speak title="ฟังคำถาม">🔊 ฟัง</button></div>' +
      '<div class="qtext">' + rich(q.q) + '</div>' +
      '<div class="choices' + (longest < 18 ? ' two' : '') + '">' + ch + '</div></div>' +
      '<div class="qnav"><button class="btn alt" data-prev ' + (quiz.cur === 0 ? 'disabled' : '') + '>◀ ข้อก่อน</button>' +
      (last ? '<button class="btn green" data-submit>✅ ส่งคำตอบ</button>' : '<button class="btn" data-next>ข้อต่อไป ▶</button>') + '</div>');
    app.querySelector('[data-speak]').onclick = function () { speak(spoken, s.lang === 'en' ? 'en-US' : 'th-TH'); };
    var sel = app.querySelector('.choice.sel');
    if (sel && matchMedia('(min-width:1600px)').matches) sel.focus();
  }

  function submitQuiz() {
    var missing = quiz.items.filter(function (x) { return x.pick === null; }).length;
    if (missing && !confirm('ยังไม่ได้ตอบ ' + missing + ' ข้อ จะส่งเลยไหม?')) return;
    var s = quiz.s, ctx = quiz.ctx, right = 0;
    quiz.items.forEach(function (x) { if (x.pick === s.quiz[x.qi].answer) right++; });
    if (!quiz.retry) saveScore(ctx.g.id, ctx.p.id, s.id, right, quiz.items.length);
    var wrong = quiz.items.filter(function (x) { return x.pick !== s.quiz[x.qi].answer; })
      .map(function (x) { return x.qi + 1; }).sort(function (a, b) { return a - b; });
    logResult({ time: new Date().toISOString(), kid: kid() || '', grade: ctx.g.name, period: ctx.p.name, subject: s.name,
      kind: quiz.retry ? 'ทำข้อที่ผิดซ้ำ' : 'แบบฝึกหัด', score: right, total: quiz.items.length,
      wrong: wrong.join(', '), wrongText: wrong.map(function (n) { return n + ') ' + String(s.quiz[n - 1].q).replace(/\*\*/g, '').slice(0, 50); }).join(' | ') });
    drawResult(right);
  }

  function drawResult(right) {
    var s = quiz.s, ctx = quiz.ctx, g = ctx.g, p = ctx.p, n = quiz.items.length;
    var pct = n ? right / n : 0;
    var stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : pct > 0 ? 1 : 0;
    var msg = pct === 1 ? 'เก่งมาก ถูกทุกข้อเลย!' : pct >= 0.8 ? 'เก่งมาก เกือบเต็มแล้ว!' : pct >= 0.5 ? 'ดีแล้ว ลองดูข้อที่ผิดอีกนิดนะ' : 'ไม่เป็นไร อ่านสรุปแล้วลองใหม่นะ';
    var wrongIdx = [];
    var rev = quiz.items.map(function (x, i) {
      var q = s.quiz[x.qi], ok = x.pick === q.answer;
      if (!ok) wrongIdx.push(x.qi);
      return '<div class="rev' + (ok ? '' : ' wrong') + '" data-kind="' + (ok ? 'ok' : 'bad') + '">' +
        '<div class="q">' + (ok ? '✅' : '❌') + ' ข้อ ' + (i + 1) + '. ' + rich(q.q) + '</div>' +
        '<div class="line">หนูตอบ: <span class="' + (ok ? 'ok' : 'bad') + '">' + (x.pick === null ? 'ไม่ได้ตอบ' : rich(q.choices[x.pick])) + '</span></div>' +
        (ok ? '' : '<div class="line">คำตอบที่ถูก: <span class="ok">' + rich(q.choices[q.answer]) + '</span></div>') +
        (q.explain ? '<div class="why">💡 ' + rich(q.explain) + '</div>' : '') + '</div>';
    }).join('');
    var base = '#/' + g.id + '/' + p.id + '/' + s.id;
    render('<div class="score"><div>' + esc(s.name) + ' • ' + esc(g.name) + ' ' + esc(p.name) + '</div>' +
      '<div class="num">' + right + ' / ' + n + '</div><div class="stars">' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '</div><div>' + msg + '</div></div>' +
      '<div class="actions">' + (wrongIdx.length ? '<button class="btn" data-retry data-autofocus>🔁 ทำเฉพาะข้อที่ผิด (' + wrongIdx.length + ')</button>' : '') +
      '<a class="btn green" href="' + base + '/quiz">✏️ ทำใหม่ทั้งหมด</a><a class="btn alt" href="' + base + '">📖 กลับไปอ่านสรุป</a></div>' +
      '<div class="tabs"><button class="btn alt" data-filter="all">ดูทุกข้อ</button><button class="btn alt" data-filter="bad">ดูเฉพาะข้อผิด</button></div>' +
      '<h2>ตรวจคำตอบ</h2><div id="revs">' + rev + '</div>');
    var r = app.querySelector('[data-retry]');
    if (r) r.onclick = function () { startQuiz(ctx, s.id, wrongIdx); };
    app.querySelectorAll('[data-filter]').forEach(function (b) {
      b.onclick = function () {
        var f = b.getAttribute('data-filter');
        app.querySelectorAll('.rev').forEach(function (e) { e.style.display = f === 'all' || e.getAttribute('data-kind') === f ? '' : 'none'; });
      };
    });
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

  /* keyboard: ก-ง / 1-4 to answer, arrows for TV remotes */
  document.addEventListener('keydown', function (e) {
    if (quiz && app.querySelector('.qcard')) {
      var n = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 }[e.key];
      if (n !== undefined) {
        var btns = app.querySelectorAll('.choice');
        if (btns[n]) { btns[n].click(); e.preventDefault(); return; }
      }
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) < 0) return;
    var focusables = Array.prototype.slice.call(document.querySelectorAll('a[href],button:not([disabled])')).filter(function (el) { return el.offsetParent !== null; });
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

  function notFound() {
    setCrumbs([]);
    render('<h1>ไม่พบหน้านี้</h1><div class="actions"><a class="btn" href="#/">กลับหน้าแรก</a></div>');
  }

  function route() {
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!(parts.length === 4 && parts[3] === 'quiz')) quiz = null;
    kidBar();
    if (!kid()) return kidPicker();
    if (parts[0] === 'game') {
      var gm = window.Games && window.Games[parts[1]];
      if (!gm) return notFound();
      setCrumbs([{ label: 'เกมฝึก' }]);
      return gm(app, { esc: esc, speak: speak, render: render });
    }
    load('data/catalog.json').then(function (cat) {
      if (!parts.length) return home(cat);
      if (parts.length === 1) return gradePage(cat, parts[0]);
      return periodData(cat, parts[0], parts[1]).then(function (ctx) {
        if (!ctx) return notFound();
        if (parts.length === 2) return periodPage(ctx);
        if (parts.length === 3) return subjectPage(ctx, parts[2]);
        if (parts[3] === 'quiz') return startQuiz(ctx, parts[2]);
        notFound();
      });
    }).catch(function (err) {
      render('<h1>โหลดไม่สำเร็จ</h1><p class="sub">' + esc(err.message) + '</p><div class="actions"><a class="btn" href="#/">ลองใหม่</a></div>');
    });
  }
  window.addEventListener('hashchange', route);
  route();
})();
