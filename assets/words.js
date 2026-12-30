// เกมศัพท์อังกฤษ Word Quest: เลือกชุดคำ (ตาม level หรือตามหมวด) แล้วเล่น 3 ด่าน: จับคู่คำแปล / เติมตัวที่หาย / ฟังแล้วพิมพ์
// คำ หมวด level และค่ากติกาทั้งหมดอ่านจาก data/games/words.json สุ่มคำใหม่ทุกรอบ จับเวลาแบบนับขึ้น
// อันดับ: ผิดน้อยกว่าอยู่สูงกว่า ถ้าเท่ากันดูเวลา · env จาก app.js เหมือน sort.js
(function () {
  'use strict';
  var UI = window.UI, env = null, CFG = null, BANK = null, KEYS = { q: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], a: ['abcdefghi', 'jklmnopqr', 'stuvwxyz'] };
  var ST = [
    { id: 'match', name: 'จับคู่คำแปล', en: 'Match', desc: 'แตะคำอังกฤษ แล้วแตะคำแปล', h: 205, art: '<u class="wg-w">cat</u><hr><u class="wg-em">🐱</u>' },
    { id: 'fill', name: 'เติมตัวที่หาย', en: 'Missing letters', desc: 'ดูรูปกับคำไทย เติมตัวที่ขาด', h: 38, art: '<u>c</u><u class="wg-q">?</u><u>t</u>' },
    { id: 'spell', name: 'ฟังแล้วพิมพ์', en: 'Listen and spell', desc: 'ฟังเสียง แล้วพิมพ์เองทุกตัว', h: 150, ic: 'sound', art: '<u class="wg-q">?</u><u class="wg-q">?</u>' }];
  // Score Board: 1 ตารางต่อชุดคำต่อด่าน ขนาด = เลขชุด (level n = n0, หมวด n = 1000 + n0) + ด่าน 1–3 · v = ผิดกี่ครั้ง + 1 (v ต้องมากกว่า 0)
  var META = { note: 'ผิดน้อยกว่าอยู่สูงกว่า ถ้าเท่ากันดูเวลา', sizes: [], groups: [], load: load, last: function () { return S.set && S.set.id; },
    cell: function (x) { return '<td class="u-r"><b>' + miss(x.v - 1) + '</b></td><td class="u-r">' + UI.clock(x.t) + '</td>'; }, say: function (x) { return miss(x.v - 1) + ' ' + UI.clock(x.t); } };
  function size(o, st) { return o.no + st + 1; }
  var S = { v: 'pick', by: 'cat', set: null, st: 0, at: 0, sum: 0, iv: 0, q: [], i: 0, bad: 0, log: [], msg: '', lock: false };
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function esc(s) { return env.esc(s); }
  function em(c) { return '<i class="wg-em" aria-hidden="true">' + c + '</i>'; }
  function H(h) { return ' data-h style="--h:' + h + '"'; }

  /* ---------- คลังคำ ---------- */
  function load(c) {
    CFG = c; var per = c.perLevel, sec = {}, sets = { cat: [], lv: [] };
    c.sections.forEach(function (s) { sec[s.id] = s; s.sets = []; });
    c.categories.forEach(function (k) {
      var ws = c.words.filter(function (w) { return w.g.indexOf(k.id) >= 0; }).map(function (w) { var s = (w.s || {})[k.id] || {}; return { e: w.e, t: s.t || w.t, i: s.i || w.i || '' }; });
      var o = { id: k.id, no: 1000 + k.n * 10, name: k.name, en: k.en, h: sec[k.section].hue, icon: k.icon, face: k.section === 'us' || k.section === 'basics', words: ws }; sec[k.section].sets.push(o); sets.cat.push(o);
    });
    var lw = c.words.filter(function (w) { return !w.x; }).map(function (w) { return { e: w.e, t: w.t, i: w.i || '' }; });
    for (var n = 0; n * per < lw.length; n++) sets.lv.push({ id: 'L' + (n + 1), no: (n + 1) * 10, lv: n + 1, name: 'Level ' + (n + 1), en: n ? '' : 'คำใกล้ตัวที่สุด', h: (200 + n * 37) % 360, words: lw.slice(n * per, n * per + per) });
    sets.cat.concat(sets.lv).forEach(function (o) { o.pics = pics(o); });
    BANK = sets;
    META.sizes = []; sets.lv.concat(sets.cat).forEach(function (o) { ST.forEach(function (s, i) { META.sizes.push([size(o, i), s.name, o.name, o.id]); }); });
    META.groups = [['ตาม level', sets.lv]].concat(c.sections.map(function (s) { return [s.name, s.sets]; }));
  }
  var FACE = /[\u{1F600}-\u{1F64F}\u{1F910}-\u{1F92F}\u{1F970}-\u{1F97A}]/u; // รูปหน้าคนไม่ใช้ตกแต่งหมวดที่ไม่เกี่ยว
  function pics(o) { var l = []; o.words.forEach(function (w) { if (w.i && w.i !== o.icon && (o.face || !FACE.test(w.i)) && l.indexOf(w.i) < 0) l.push(w.i); }); var k = Math.max(1, Math.floor(l.length / 7)); return l.filter(function (x, i) { return i % k === 0; }).slice(0, 7); }
  function typeable(w) { return /^[A-Za-z]{3,11}$/.test(w.e); }
  function clash(a, b) { // คำที่คำแปลหรือความหมายชนกัน ห้ามอยู่กระดานเดียวกัน
    return a.e === b.e || a.t === b.t || a.i && a.i === b.i || CFG.same.some(function (g) { return g.indexOf(a.e) >= 0 && g.indexOf(b.e) >= 0; });
  }
  function draw10() { // ด่านพิมพ์ใช้คำเดี่ยวก่อน หมวดที่คำเดี่ยวไม่พอ (เช่น อาหารไทย) เติมด้วยวลีสั้น เว้นวรรคให้เอง
    var l = S.set.words, one, n = CFG.round; if (!S.st) return mix(l).slice(0, n);
    one = mix(l.filter(typeable)).slice(0, n);
    return one.length < n ? mix(one.concat(mix(l.filter(function (w) { return /^[A-Za-z]+( [A-Za-z]+)+$/.test(w.e) && w.e.length <= CFG.phrase; })).slice(0, n - one.length))) : one;
  }
  function boards() { // จับคู่: แบ่งเป็นกระดานละ CFG.pairs คู่
    var out = [], left = mix(S.set.words), n = Math.min(CFG.round, Math.floor(left.length / CFG.pairs) * CFG.pairs);
    while (out.length * CFG.pairs < n) {
      var b = [];
      left.slice().forEach(function (w) { if (b.length < CFG.pairs && !b.some(function (x) { return clash(x, w); })) { b.push(w); left.splice(left.indexOf(w), 1); } });
      out.push(b);
    }
    return out;
  }
  function gaps(w) { // ตัวที่หาย: ตามความยาวคำ ไม่ให้ตัวแรกหายถ้าเลี่ยงได้
    var n = CFG.missing.filter(function (m) { return w.e.length <= m[0]; })[0][1], ix = [];
    for (var i = 1; i < w.e.length; i++) if (w.e[i] !== ' ' && w.e[i - 1] !== ' ') ix.push(i);
    return mix(ix).slice(0, n).sort(function (a, b) { return a - b; });
  }

  /* ---------- หน้าเลือกคำ ---------- */
  function stars(n) { return [1, 2, 3].map(function (i) { return i <= n ? '<span>★</span>' : '<s>★</s>'; }).join(''); }
  function card(o) {
    var got = ST.filter(function (s, i) { return env.mine(size(o, i)); }).length; // ดาว = เล่นจบแล้วกี่ด่าน
    return '<button type="button" class="wg-c" data-w="set:' + o.id + '"' + H(o.h) + '><span class="wg-pic">' + (o.lv ? '<span class="wg-num">' + o.lv + '</span>' : em(o.icon) + em(o.pics[0] || '') + em(o.pics[1] || '')) + '</span><b>' + esc(o.name) + '</b><small>' + (o.lv ? o.pics.slice(0, 3).map(em).join(' ') : esc(o.en)) + '</small>' +
      (got ? '<span class="wg-stars" aria-label="เล่นแล้ว ' + got + ' ด่าน">' + stars(got) + '</span>' : '') + '</button>';
  }
  function pick(keep) {
    stop(); S.v = 'pick';
    var cat = S.by === 'cat';
    env.render('<div class="wg"><div><h1>ศัพท์อังกฤษ <span>Word Quest</span></h1><p class="u-mut">จำคำศัพท์ได้มากขึ้น อ่านออก และสะกดเองได้</p></div>' +
      '<div class="wg-tab" role="tablist"><button type="button" role="tab" data-w="by:cat" aria-selected="' + cat + '">ตามหมวด</button><button type="button" role="tab" data-w="by:lv" aria-selected="' + !cat + '">ตาม level</button></div>' +
      (cat ? '<div class="wg-jump">' + CFG.sections.map(function (s) { return '<button type="button" data-w="jump:' + s.id + '"' + H(s.hue) + '>' + em(s.sets[0].icon) + esc(s.name) + '</button>'; }).join('') + '</div>' +
        CFG.sections.map(function (s) { return '<section class="wg-sec" id="wg-' + s.id + '"><h2>' + esc(s.name) + ' <small>' + esc(s.en) + '</small></h2><div class="wg-cards">' + s.sets.map(card).join('') + '</div></section>'; }).join('')
        : '<p class="u-mut u-sm">level ละ ' + CFG.perLevel + ' คำ level แรกเป็นคำใกล้ตัวที่สุด เลือกเล่น level ไหนก่อนก็ได้</p><div class="wg-cards">' + BANK.lv.map(card).join('') + '</div>') + '</div>', keep);
  }
  /* ---------- หน้าเลือกด่าน ---------- */
  var SPOT = [[50, 82, 46], [27, 90, 30], [74, 91, 32], [11, 78, 22], [90, 76, 22]];
  function hero(o) {
    var l = (o.lv ? [] : [o.icon]).concat(o.pics);
    return '<div class="wg-hero"' + H(o.h) + ' aria-hidden="true">' + (o.lv ? '<span class="wg-lv">' + o.lv + '</span>' : '') + SPOT.map(function (p, i) {
      if (o.lv && (i === 0 || i > 4)) return ''; var c = l[i]; return c ? '<i class="wg-em" style="left:' + p[0] + '%;top:' + p[1] + '%;font-size:' + p[2] + 'cqh">' + c + '</i>' : ''; }).join('') + '</div>';
  }
  function choose() {
    stop(); S.v = 'set'; var o = S.set;
    env.render('<div class="wg"><button type="button" class="wg-back" data-w="pick">' + UI.svg('go') + 'เลือกคำชุดอื่น</button>' + hero(o) +
      '<div class="wg-ttl"><h1>' + esc(o.name) + ' <span>' + esc(o.en) + '</span></h1><span class="u-mut">' + o.words.length + ' คำ สุ่มมารอบละ ' + CFG.round + ' คำ</span></div>' +
      '<div class="wg-stage">' + ST.map(function (s, i) {
        var b = env.mine(size(o, i));
        return '<button type="button" class="wg-s" data-w="go:' + i + '"' + H(s.h) + '><span class="wg-art" aria-hidden="true">' + (s.ic ? UI.svg(s.ic) : '') + s.art + '</span><b>' + s.name + '</b><small>' + s.desc + '</small><span class="wg-best">' + (b ? 'ดีที่สุด: ' + META.say(b) : 'ยังไม่เคยเล่น') + '</span></button>';
      }).join('') + '</div><div id="wgb"></div></div>');
    env.board(size(o, S.st), document.getElementById('wgb'));
  }

  /* ---------- เล่น ---------- */
  function stop() { clearInterval(S.iv); S.iv = 0; S.at = S.sum = 0; S.lock = false; if (S.v === 'play' && window.speechSynthesis) speechSynthesis.cancel(); }
  function secs() { return (S.sum + (S.at ? window.GameBack.now() - S.at : 0)) / 1000; }
  function start(k) {
    stop(); S.v = 'play'; S.st = k; S.i = S.bad = 0; S.log = []; S.at = window.GameBack.now();
    if (!k) { S.q = boards(); S.N = S.q.reduce(function (a, b) { return a + b.length; }, 0); board(); } else { S.q = draw10(); S.N = S.q.length; next(); }
    S.iv = setInterval(function () { var e = document.getElementById('wgt'); if (!env.alive()) return stop(); if (e) e.textContent = UI.clock(secs()); }, 500);
  }
  function hold() { if (S.at) { S.sum += window.GameBack.now() - S.at; S.at = 0; } S.lock = true; }
  function run() { S.at = window.GameBack.now(); S.lock = false; }
  function bar() {
    var d = ''; for (var i = 0; i < S.N; i++) d += '<i class="' + (S.log[i] ? S.log[i].bad ? 'n' : 'y' : S.st && i === S.i ? 'c' : '') + '"></i>';
    return '<div class="wg-bar"><button type="button" class="wg-x" data-w="quit" aria-label="ออกจากรอบนี้"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="wg-dots" role="img" aria-label="ทำแล้ว ' + S.log.length + ' จาก ' + S.N + ' คำ">' + d + '</div><span class="wg-t">' + UI.svg('clock') + '<span id="wgt">' + UI.clock(secs()) + '</span></span></div>';
  }
  function say(w) { env.speak(w.e, 'en-US'); }
  function thai(w) { return w.t.split(/\s*[\/()]\s*/).filter(Boolean); } // "ซ้าย / เหลือ" พูดทีละคำ ไม่อ่านเครื่องหมาย
  function sayTh(w) { env.speak(thai(w), 'th-TH'); }
  function sayBoth(w) { env.speak([w.e].concat(thai(w)), 'en-US'); } // app.js แยกเสียงอังกฤษกับไทยให้เอง
  function sp(i) { return '<button type="button" class="wg-sp" data-w="say:' + i + '" aria-label="ฟังเสียง ' + esc(S.L[i].e) + '">' + UI.svg('sound') + '</button>'; }
  // จบข้อ (ด่าน 1 = จับคู่ครบทั้งชุด): เวลาหยุดอยู่ รอกดปุ่มนี้
  function fin() { return '<button type="button" class="u-btn u-p u-wide wg-go" data-w="next">' + (S.i + 1 < S.q.length ? 'ข้อถัดไป' : 'ดูผล') + '</button>'; }
  function took() { return Math.max(1, Math.round(S.sum / 1000)); }
  function wait() { hold(); if (S.i + 1 >= S.q.length) S.res = env.best(size(S.set, S.st), S.bad + 1, took()); UI.calm(); if (S.st) type(); else match(); UI.reach(document.querySelector('[data-w="next"]')); }
  function go() { if (S.v !== 'play' || !S.lock) return; UI.calm(); S.msg = ''; if (++S.i >= S.q.length) return end(); if (S.st) return next(); run(); board(); }
  // ด่าน 1
  function board() { S.L = S.q[S.i]; S.R = mix(S.L); while (S.R.every(function (w, i) { return w === S.L[i]; })) S.R = mix(S.L); S.a = S.b = -1; S.ok = []; S.no = null; S.miss = {}; match(); }
  function match() {
    function cls(side, i, w) { var k = S.ok.indexOf(w); return k >= 0 ? ' ok"' + H((k * 72 + 150) % 360) + ' disabled' : S.no && S.no[side] === i ? ' no"' : S[side] === i ? ' on"' : '"'; }
    env.render('<div class="wg wg-play">' + bar() + '<p class="wg-ask">แตะคำอังกฤษ แล้วแตะคำแปลที่ตรงกัน</p><div class="wg-m">' + S.L.map(function (w, i) {
      var r = S.R[i];
      return '<div class="wg-en">' + sp(i) + '<button type="button" lang="en" data-w="a:' + i + '" aria-pressed="' + (S.a === i) + '" class="wg-p' + cls('a', i, w) + '>' + esc(w.e) + '</button></div><button type="button" data-w="b:' + i + '" aria-pressed="' + (S.b === i) + '" class="wg-p' + cls('b', i, r) + '>' + (r.i ? em(r.i) : '') + '<span>' + esc(r.t) + '</span></button>';
    }).join('') + '</div><p class="wg-msg" role="status">' + S.msg + '</p>' + (S.lock ? fin() : '') + '</div>', true);
  }
  function tap(side, i) {
    if (S.lock) return; S.no = null; S.msg = ''; S[side] = S[side] === i ? -1 : i;
    // แตะอังกฤษพูดอังกฤษอย่างเดียว (พูดไทยด้วยจะเป็นการเฉลย) แตะไทยพูดไทย จับคู่ถูกพูดอังกฤษแล้วตามด้วยไทย
    var yes = S.a >= 0 && S.b >= 0 && S.L[S.a] === S.R[S.b];
    if (yes) sayBoth(S.L[S.a]); else if (S[side] >= 0) { if (side === 'a') say(S.L[i]); else sayTh(S.R[i]); }
    if (S.a >= 0 && S.b >= 0) {
      var w = S.L[S.a];
      if (yes) { S.ok.push(w); S.log.push({ w: w, bad: S.miss[w.e] || 0 }); S.msg = '<span class="u-yes" lang="en">' + esc(w.e) + '</span> = ' + esc(w.t); }
      else { S.bad++; S.miss[w.e] = (S.miss[w.e] || 0) + 1; S.no = { a: S.a, b: S.b }; S.msg = '<span class="u-bad">ยังไม่ใช่ ลองคำอื่น</span>'; }
      S.a = S.b = -1;
      if (S.ok.length === S.L.length) return wait();
    }
    match();
  }
  // ด่าน 2 กับ 3
  function next() {
    var w = S.q[S.i]; S.L = [w]; S.try = 0; S.msg = ''; S.mark = null; S.gap = S.st === 1 ? gaps(w) : w.e.split('').map(function (c, i) { return i; }).filter(function (i) { return w.e[i] !== ' '; }); S.in = []; run(); type();
    if (S.st === 2 || window.GameSay.on()) say(w);
  }
  function kb() {
    var k = 'q'; try { k = localStorage.getItem('wgkb') || 'q'; } catch (e) { /* ใช้ค่าเริ่มต้น */ }
    return k === 'a' ? 'a' : 'q';
  }
  function type() {
    var w = S.L[0], full = S.in.length === S.gap.length, k = kb();
    var ls = '<b>' + w.e.split('').map(function (c, i) {
      if (c === ' ') return '</b><b>';
      var g = S.gap.indexOf(i); if (S.lock) return '<span class="y">' + c + '</span>'; if (g < 0) return '<span class="g">' + c + '</span>';
      var x = S.in[g]; return x ? '<span class="f' + (S.mark && S.mark.indexOf(g) >= 0 ? ' n' : '') + '">' + (c < 'a' ? x.toUpperCase() : x) + '</span>' : '<span class="e' + (g === S.in.length ? ' cur' : '') + '"></span>';
    }).join('') + '</b>';
    env.render('<div class="wg wg-play">' + bar() + '<div class="wg-word"' + H(S.st === 1 ? 38 : 150) + '>' +
      (S.st === 1 ? (w.i ? '<span class="wg-big wg-em" aria-hidden="true">' + w.i + '</span>' : '') + '<span class="wg-th">' + esc(w.t) + '</span><button type="button" class="wg-hear" data-w="say:0">' + UI.svg('sound') + 'ฟังเสียง</button>'
        : '<button type="button" class="wg-hear l" data-w="say:0" aria-label="ฟังอีกครั้ง">' + UI.svg('sound') + '</button><span class="wg-th s">' + (S.lock && w.i ? em(w.i) + ' ' : '') + esc(w.t) + '</span>') +
      '<div class="wg-ls" lang="en" role="img" aria-label="' + w.e.split('').map(function (c, i) { var g = S.gap.indexOf(i); return g < 0 || S.lock ? c : S.in[g] || 'ว่าง'; }).join(' ') + '">' + ls + '</div></div>' +
      '<p class="wg-msg" role="status">' + (S.msg || (S.st === 1 ? 'เติมตัวที่หายไป' : 'พิมพ์คำที่ได้ยิน แตะลำโพงเพื่อฟังอีกครั้ง')) + '</p>' +
      '<div class="wg-kb" lang="en">' + KEYS[k].map(function (r, i) { return '<div>' + r.split('').map(function (c) { return '<button type="button" data-w="k:' + c + '">' + c + '</button>'; }).join('') + (i === 2 ? '<button type="button" class="wg-del" data-w="k:-" aria-label="ลบ"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h12v14H9l-6-7zM12.500 9.500l5 5M17.500 9.500l-5 5"/></svg></button>' : '') + '</div>'; }).join('') + '</div>' +
      (S.lock ? fin() : '<button type="button" class="u-btn u-p u-wide wg-go" data-w="ok"' + (full ? '' : ' disabled') + '>ตรวจคำตอบ</button>') +
      '<div class="wg-ft">' + (S.st === 1 ? window.GameSay.box() : '<span></span>') + '<button type="button" class="wg-ab" data-w="kb">' + (k === 'q' ? 'เรียงปุ่มแบบ ABC' : 'เรียงปุ่มแบบ QWERTY') + '</button></div></div>', true);
    if (S.st === 1) window.GameSay.bind(document.getElementById('app'), function () { say(w); });
  }
  function key(c) {
    if (S.lock) return;
    if (S.mark) { S.in = S.in.slice(0, S.mark[0]); S.mark = null; S.msg = ''; if (c === '-') return type(); } // ผิดแล้วพิมพ์ต่อ = เริ่มแก้จากตัวแรกที่ผิด
    if (c === '-') S.in.pop(); else if (S.in.length < S.gap.length) S.in.push(c);
    type();
  }
  function check() {
    var w = S.L[0]; if (S.lock || S.in.length < S.gap.length || S.mark) return;
    var bad = []; S.gap.forEach(function (p, g) { if (S.in[g] !== w.e[p].toLowerCase()) bad.push(g); });
    if (bad.length) {
      S.bad++; S.try++;
      if (S.try < CFG.tries) { S.mark = bad; S.msg = '<span class="u-bad">ยังไม่ถูก แก้ตัวสีแดงอีกที</span>'; return type(); }
    }
    S.log.push({ w: w, bad: S.try });
    S.msg = bad.length ? 'คำนี้สะกดว่า <b lang="en">' + esc(w.e) + '</b> จำไว้นะ' : '<span class="u-yes">ถูกต้อง!</span>';
    wait(); say(w);
  }

  /* ---------- จบเกม ---------- */
  function miss(n) { return n ? 'ผิด ' + n + ' ครั้ง' : 'ไม่ผิดเลย'; }
  function rate(n) { return n === 0 ? 3 : n <= CFG.star2 ? 2 : 1; }
  function end() {
    hold(); clearInterval(S.iv); S.iv = 0; S.lock = false; S.v = 'end';
    var t = took(), o = S.set, n = rate(S.bad), cf = '', nx = (S.st + 1) % 3;
    if (n > 1) for (var i = 0; i < 26; i++) cf += '<i class="wg-cf" style="left:' + rnd(2, 97) + '%;background:hsl(' + rnd(0, 359) + ' 80% 58%);animation-delay:' + rnd(0, 9) / 10 + 's"></i>';
    S.L = S.log.map(function (x) { return x.w; });
    env.render('<div class="wg"><div class="wg-end"' + H(ST[S.st].h) + '>' + cf + '<div class="wg-bs" role="img" aria-label="ได้ ' + n + ' ดาว">' + stars(n) + '</div><h1>' + ['ผ่านแล้ว!', 'เก่งมาก!', 'สุดยอด!'][n - 1] + '</h1><p>' + esc(o.name) + ' ด่าน' + ST[S.st].name + '</p><div class="wg-k"><span><b>' + UI.clock(t) + '</b><small>เวลา</small></span><span><b>' + S.bad + '</b><small>ผิด (ครั้ง)</small></span></div><p id="wgr" class="u-sm"></p></div>' +
      '<div class="wg-act"><button type="button" class="u-btn" data-w="go:' + S.st + '">เล่นอีกครั้ง</button><button type="button" class="u-btn u-p" data-w="go:' + nx + '">ด่าน' + ST[nx].name + '</button></div>' +
      '<div class="wg-2"><section class="u-card"><header><h2>คำที่เล่นรอบนี้</h2><small>แตะลำโพงเพื่อฟัง</small></header><div class="wg-rv">' + S.log.map(function (x, i) { return '<div>' + (x.w.i ? em(x.w.i) : '<i class="wg-em"></i>') + '<span><b lang="en">' + esc(x.w.e) + '</b><small>' + esc(x.w.t) + '</small></span>' + (x.bad ? '<em>ผิด ' + x.bad + '</em>' : '') + sp(i) + '</div>'; }).join('') + '</div></section><div id="wgb"></div></div>' +
      '<button type="button" class="wg-back" data-w="back">' + UI.svg('go') + 'กลับไปเลือกด่าน</button></div>');
    S.res.then(function (m) { var p = document.getElementById('wgr'); if (p && m) p.textContent = m; var b = document.getElementById('wgb'); if (b) env.board(size(o, S.st), b); });
  }

  document.addEventListener('click', function (e) {
    var b = env && env.alive() && e.target.closest && e.target.closest('[data-w]'); if (!b || b.disabled) return;
    var a = b.getAttribute('data-w').split(':'), x = a[1], f = a.join(':');
    switch (a[0]) {
      case 'by': S.by = x; pick(); break;
      case 'jump': document.getElementById('wg-' + x).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); return;
      case 'pick': pick(); break;
      case 'back': case 'quit': choose(); break;
      case 'set': S.set = BANK.cat.concat(BANK.lv).filter(function (o) { return o.id === x; })[0]; S.st = 0; choose(); break;
      case 'go': start(Number(x)); return;
      case 'say': say(S.L[Number(x)]); return;
      case 'a': case 'b': tap(a[0], Number(x)); break;
      case 'k': key(x); break;
      case 'ok': check(); return;
      case 'next': go(); return;
      case 'kb': try { localStorage.setItem('wgkb', kb() === 'q' ? 'a' : 'q'); } catch (err) { /* จำไม่ได้ก็เล่นต่อได้ */ } type(); break;
    }
    var n = document.querySelector('[data-w="' + f + '"]'); if (n) n.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', function (e) { // แป้นพิมพ์จริง
    if (!env || !env.alive() || S.v !== 'play' || !S.st || S.lock || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); key(e.key.toLowerCase()); } else if (e.key === 'Backspace') { e.preventDefault(); key('-'); } else if (e.key === 'Enter' && S.in.length === S.gap.length) { e.preventDefault(); check(); }
  });
  window.Games = window.Games || {};
  window.Games.words = function (el, e) { env = e; S.set = null; load(e.cfg); pick(); e.sync().then(function () { if (e.alive() && S.v === 'pick') pick(true); }); };
  window.Games.words.board = META; // app.js ใช้วาด Score Board
  window.Games.words.ui = true;
  window.Games.words.check = function (c) { // check-site.js: ลองสุ่มโจทย์ทุกชุดทุกด่าน คืนรายการที่ผิด
    var bad = [], seen = {}, no = {};
    c.words.forEach(function (w) { if (!/^[A-Za-z][A-Za-z '.-]*$/.test(w.e || '') || !w.t || !Array.isArray(w.g)) bad.push('คำ "' + w.e + '" ไม่ครบ (e, t, g)'); if (seen[w.e]) bad.push('คำ "' + w.e + '" ซ้ำ'); seen[w.e] = 1; });
    c.categories.forEach(function (k) { if (!(k.n >= 1 && k.n < 900 && k.n % 1 === 0) || no[k.n]) bad.push('หมวด ' + k.id + ' ต้องมีเลข n 1–899 ไม่ซ้ำ (Score Board ผูกกับเลขนี้)'); no[k.n] = 1; if (!c.sections.some(function (s) { return s.id === k.section; })) bad.push('หมวด ' + k.id + ' ไม่มีกลุ่ม ' + k.section); });
    if (bad.length) return bad;
    load(c);
    BANK.cat.concat(BANK.lv).forEach(function (o) {
      S.set = o;
      for (var r = 0; r < 20; r++) for (S.st = 0; S.st < 3; S.st++) {
        var n = S.st ? draw10().length : boards().filter(function (b) { return b.length === c.pairs; }).length * c.pairs;
        if (n !== c.round) { bad.push('ชุด ' + o.id + ' ด่าน ' + ST[S.st].name + ' ได้ ' + n + ' คำ ต้องได้ ' + c.round); r = 99; break; }
      }
    });
    S.set = null; S.st = 0;
    return bad;
  };
  window.Games.words.test = { S: S, start: start, end: end, choose: choose, pick: pick, bank: function () { return BANK; }, typeable: typeable, ST: ST };
})();
