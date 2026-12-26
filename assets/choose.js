/* เกมเลือกประโยคสัญลักษณ์: อ่านเรื่อง แล้วเลือกประโยคสัญลักษณ์ที่ตรงกับเรื่องให้ครบทุกอัน (ไม่มี x ไม่ต้องคิดคำตอบ)
   2 เครื่องหมายขึ้นไปใส่วงเล็บทุกครั้ง · ไม่จับเวลา ไม่มี Score Board · ดาว = ถูกครบตั้งแต่ครั้งแรก
   ผู้ช่วย = วาดภาพจากเรื่องให้ดู ปิดได้ · ค่าและเรื่องทั้งหมดมาจาก data/games/choose.json ดู docs/content-spec.md หัวข้อ 3.1
   ใช้ตัวการ์ตูนน้องเท่ากับจาก assets/solve.js และ style .sv- ชุดเดียวกัน */
(function () {
  'use strict';
  var LV = [['easy', 'ง่าย'], ['mid', 'กลาง'], ['hard', 'ยาก']], NAME = { '+': 'บวก', '−': 'ลบ', '×': 'คูณ', '÷': 'หาร' }, ALL = ['+', '−', '×', '÷'];
  var env = null, C = null, S = null, KEEP = { help: true, lv: 1, signs: ['+', '×'] }; // KEEP = ที่เลือกไว้ล่าสุด
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function any(a) { return a[rnd(0, a.length - 1)]; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function P(o) { return o === '×' || o === '÷' ? 2 : 1; }
  function rep(t, n) { return new Array(n + 1).join(t); }

  /* ---------- ประโยคสัญลักษณ์: '(a×b)+c' → ต้นไม้ { l, o, r } ---------- */
  var TREES = {};
  function tree(s) {
    if (TREES[s]) return TREES[s];
    var i = 0;
    function atom() { if (s.charAt(i) !== '(') return s.charAt(i++); i++; var t = line(); i++; return t; }
    function line() { var l = atom(); while (i < s.length && s.charAt(i) !== ')') { var o = s.charAt(i++); l = { l: l, o: o, r: atom() }; } return l; }
    return (TREES[s] = line());
  }
  function calc(a, o, b) { return o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b; }
  function val(t, v) { return t.o ? calc(val(t.l, v), t.o, val(t.r, v)) : v[t]; }
  function steps(t, v, f) { return !t.o || steps(t.l, v, f) && steps(t.r, v, f) && f(val(t.l, v), t.o, val(t.r, v)); } // ทุกขั้นต้องผ่าน f
  function neat(t, v) { return steps(t, v, function (a, o, b) { var r = calc(a, o, b); return r > 0 && r % 1 === 0; }); } // ทุกขั้นเป็นจำนวนนับ
  function ops(s) { return ALL.filter(function (o) { return s.indexOf(o) >= 0; }); }
  function many(s) { return s.replace(/[^+−×÷]/g, '').length; }
  function show(s, v) { return s.replace(/[a-d]/g, function (k) { return v[k]; }).replace(/[+−×÷]/g, ' $& '); }
  function fits(a, o, b, c) { // ผลของขั้นนี้อยู่ในช่วงของชั้น หารลงตัว ไม่ติดลบ
    if (o === '+') return a + b <= c.sum;
    if (o === '−') return a > b;
    if (o === '×') return Math.min(a, b) > 1 && Math.min(a, b) <= c.small && Math.max(a, b) <= c.big;
    return b > 1 && b <= c.small && a % b === 0 && a / b > 1 && a / b <= c.quot;
  }

  /* ---------- โจทย์ ---------- */
  function picks(c, signs) { return signs.filter(function (s) { return c.ops.indexOf(s) >= 0; }); }
  function pool(c, lv, signs) { // เรื่องที่ใช้แต่เครื่องหมายที่เลือก
    var ok = picks(c, signs);
    return c.stories.filter(function (t) { return t.lv.indexOf(LV[lv][0]) >= 0 && ops(t.f).every(function (o) { return ok.indexOf(o) >= 0; }); });
  }
  function size(c, lv, signs) { return Math.max.apply(null, pool(c, lv, signs).map(function (t) { return many(t.f); })); }
  function numbers(t, c) { // สุ่มเลขให้ทุกขั้นอยู่ในช่วงของชั้น เลขในเรื่องไม่ซ้ำกัน
    var f = tree(t.f), ks = 'abcd'.slice(0, many(t.f) + 1).split(''), max = t.max || Infinity, k, v, n;
    function ok(a, o, b) { return fits(a, o, b, c) && calc(a, o, b) <= max; }
    for (k = 0; k < 60000; k++) {
      v = {}; n = ks.map(function (x) { return (v[x] = Math.random() < .55 ? rnd(2, 9) : rnd(2, c.leaf)); });
      if (n.some(function (x, i) { return n.indexOf(x) !== i; }) || t.less && !(v[t.less[0]] < v[t.less[1]])) continue;
      if (steps(f, v, ok)) return v;
    }
    return null;
  }
  function world(c, t, v) { // ใครมีอะไร: เลขใหญ่เป็นร้าน เลขเล็กเป็นเด็ก → ฟังก์ชันที่เติมคำในเรื่อง
    var top = 0;
    steps(tree(t.f), v, function (a, o, b) { top = Math.max(top, a, b, o === '+' || o === '×' ? calc(a, o, b) : 0); return true; });
    var shop = t.by ? t.by === 'shop' : top > c.bulk, w = shop ? c.shop : c.kid, who = mix(w.names), get = any(w.get);
    var it = t.item ? c.items.filter(function (x) { return x.id === t.item; })[0] : any(c.items);
    function n(k) { return v[k] + ' ' + it.unit; }
    var WORD = { 'คน1': who[0], 'คน2': who[1], 'ของ': it.name, 'หน่วย': it.unit, 'กล่อง': it.box, 'ใบ': it.into };
    var SAY = {
      'มี': function (a) { return who[0] + 'มี' + it.name + ' ' + n(a); },
      'กอง': function (a, b) { return who[0] + 'มี' + it.name + ' ' + v[a] + ' ' + it.box + ' ' + it.box + 'ละ ' + n(b); },
      'ได้': function (a) { return get + ' ' + n(a); }, 'ได้อีก': function (a) { return w.get2 + ' ' + n(a); },
      'ออก': function (a) { return (w.eat && it.food && v[a] < 7 ? w.eat : w.out) + ' ' + n(a); }, 'ออกอีก': function (a) { return w.out2 + ' ' + n(a); }
    };
    return { box: it.box, icon: t.icon || it.id, say: function (s) {
      return s.replace(/\{([^}]+)\}/g, function (all, k) {
        var p = k.split(' '), two = k.split('|');
        return two[1] ? two[shop ? 0 : 1] : SAY[p[0]] ? SAY[p[0]](p[1], p[2]) : k in v ? v[k] : k in WORD ? WORD[k] : all;
      });
    } };
  }
  function when(x, v, lv) { return !x || (x === 'hard' ? lv === 2 : v[x.charAt(0)] === Number(x.slice(2))); } // เงื่อนไขของตัวเลือก: 'hard' หรือ 'a=2'
  function make(c, lv, signs, past, only) { // only = เอาเรื่องกับแบบถูกผิดทั้งหมด ไม่จัดตัวเลือก (problem.js)
    var L = c.levels[LV[lv][0]], used = (past || []).map(function (q) { return q.t; }), had = used.map(function (t) { return t.f; }).join('');
    var row = pool(c, lv, signs).map(function (t) { // เรื่องที่ยังไม่ออก และเครื่องหมายที่ยังไม่ได้ใช้ มาก่อน
      var o = ops(t.f); return [t, 3 * Math.random() + o.length + 2 * o.filter(function (x) { return had.indexOf(x) < 0; }).length - 9 * used.filter(function (x) { return x === t; }).length];
    }).sort(function (a, b) { return b[1] - a[1]; });
    for (var i = 0; i < row.length; i++) { var q = only ? facts(c, lv, row[i][0]) : ask(c, lv, L, row[i][0]); if (q) return q; }
    throw new Error('data/games/' + c.game + '.json: สุ่มโจทย์ไม่ได้ ' + LV[lv][0] + ' ' + picks(c, signs).join(''));
  }
  function facts(c, lv, t) { // เรื่องหนึ่งข้อพร้อมตัวเลข ภาพ แบบที่ถูกและแบบที่มักเข้าใจผิดทั้งหมด
    var v = numbers(t, c); if (!v) return null;
    var w = world(c, t, v), ans = val(tree(t.f), v);
    function ready(l) {
      return l.filter(function (e) { return when(e[2], v, lv) && ops(e[0]).every(function (o) { return c.ops.indexOf(o) >= 0; }); })
        .map(function (e) { return { f: e[0], t: show(e[0], v), why: w.say(e[1]) }; });
    }
    function whole(e) { return neat(tree(e.f), v); }
    var yes = ready(t.yes).filter(function (e) { return whole(e) && val(tree(e.f), v) === ans; });
    var no = mix(ready(t.no).filter(function (e) { return val(tree(e.f), v) !== ans; })); // บางเลขทำให้แบบผิดได้คำตอบเท่ากัน ตัดทิ้ง
    return { t: t, v: v, ans: ans, s: w.say(t.story), k: w.say(t.ask), box: w.box, icon: w.icon, pic: t.pic.map(function (p) { return p.map(function (x, i) { return !i ? x : i === p.length - 1 ? w.say(x) : x in v ? v[x] : Number(x); }); }), yes: yes, no: no.filter(whole).concat(no.filter(function (e) { return !whole(e); })) };
  }
  function ask(c, lv, L, t) {
    var q = facts(c, lv, t), yes, no; if (!q) return null;
    yes = q.yes; no = q.no;
    yes = [yes[0]].concat(mix(yes.slice(1))).slice(0, Math.random() < .5 ? L.right[1] : rnd(L.right[0], L.right[1]));
    no = no.slice(0, L.choices - yes.length);
    if (no.length < 2) return null;
    yes.forEach(function (e) { e.ok = true; });
    q.c = mix(yes.concat(no)); return q;
  }

  /* ---------- เล่น ---------- */
  function rights() { return S.q.c.filter(function (c) { return c.ok; }); }
  function left() { return rights().filter(function (c) { return c.st !== 'ok'; }).length; }
  function begin() { S.scr = 'play'; S.i = 0; S.stars = []; S.past = []; S.miss = []; next(); }
  function next() {
    S.q = make(C, S.lv, S.signs, S.past); S.past.push(S.q); S.ph = 'pick'; S.bad = 0; S.look = -1; S.mood = 'idle';
    S.msg = S.lv ? 'อาจถูกมากกว่า 1 อัน เลือกให้ครบทุกอัน' : 'เลือกอันที่ตรงกับเรื่อง 1 อัน';
  }
  function pick(i) {
    var c = S.q.c[i]; if (S.ph !== 'pick' || !c || c.st) return;
    if (!S.lv) S.q.c.forEach(function (o) { if (o !== c) o.on = false; }); // ง่าย: เลือกได้อันเดียว
    c.on = !c.on;
  }
  function check() {
    if (S.ph === 'done') { if (++S.i === C.round) S.scr = 'end'; else next(); return; }
    var on = S.q.c.filter(function (c) { return c.on && !c.st; }), bad, n, again; if (!on.length) return;
    on.forEach(function (c) { c.st = c.ok ? 'ok' : 'no'; c.on = false; });
    bad = on.filter(function (c) { return !c.ok; })[0]; n = left();
    if (!bad && !n) return finish();
    S.bad++; S.mood = bad ? 'hint' : 'idle';
    if (S.bad >= C.tries || !n || !S.q.c.some(function (c) { return !c.ok && !c.st; })) return finish(n > 0); // เลือกผิดครบ หรือเหลือแต่อันที่ถูก
    again = !S.lv ? 'ลองเลือกใหม่' : n < rights().length ? 'ยังเหลืออันที่ถูกอีก ' + n + ' อัน' : 'มีอันที่ถูก ' + n + ' อัน';
    S.msg = bad ? bad.t + ' ยังไม่ใช่ ' + bad.why + ' ' + again : 'ถูกแล้ว แต่' + again;
  }
  function finish(told) {
    var n = rights().length, star = !S.bad;
    S.ph = 'done'; S.mood = told ? 'idle' : 'yes'; S.stars.push(star);
    if (!star) S.miss.push(show(S.q.t.f, S.q.v) + ' = ' + S.q.ans);
    S.msg = told ? 'มาดูเฉลยด้วยกัน อ่านเหตุผลใต้แต่ละอันนะ' : star ? 'เก่งมาก ' + (n > 1 ? 'เจอครบ ' + n + ' อัน' : 'ถูก') + 'ตั้งแต่ครั้งแรก ได้ 1 ดาว' : 'เจอครบแล้ว ข้อหน้าลองให้ถูกตั้งแต่ครั้งแรกนะ';
  }

  /* ---------- ภาพ ---------- */
  function pen(c, tip) { // ดินสอเอียง มีไส้แหลมกับยางลบ จะได้ไม่เหมือนเทียน
    return '<g transform="rotate(40 12 12)"><path d="M9 1.5h6V5H9z" fill="#f58aa8"/><path d="M9 4h6v2H9z" fill="#9aa7b8"/><path d="M9 6h6v11H9z" fill="' + c + '"/><path d="M11 6h2v11h-2z" fill="#fff" opacity=".35"/><path d="M9 17h6l-3 6.5z" fill="#f3d3a6"/><path d="M10.8 20.9h2.4L12 23.5z" fill="' + tip + '"/></g>';
  }
  var ICON = {
    candy: '<path d="M7 12L2 7v10zM17 12l5-5v10z" fill="#ff9ab5"/><circle cx="12" cy="12" r="6.5" fill="#f2456b"/><path d="M9 9q3-2.5 5 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    cookie: '<circle cx="12" cy="12" r="9.5" fill="#d9964a"/><g fill="#6b3b17"><circle cx="8.5" cy="9" r="1.7"/><circle cx="14.5" cy="8" r="1.5"/><circle cx="15.5" cy="14" r="1.7"/><circle cx="9.5" cy="15.5" r="1.6"/></g>',
    orange: '<circle cx="12" cy="13.5" r="8.5" fill="#ff8a1f"/><path d="M12 6q1-5 7-4-1 5-7 4z" fill="#3fa34d"/><path d="M7.5 11q1.5-3 4-3" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>',
    star: '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8z" fill="#ffc22e" stroke="#e08a00" stroke-width="1.2" stroke-linejoin="round"/>',
    pencil: pen('#ffb03a', '#3b2320'), red: pen('#ec4b3f', '#ec4b3f'), blue: pen('#3b9cf6', '#3b9cf6'),
    marble: '<circle cx="12" cy="12" r="9.5" fill="#4cc9a7"/><path d="M4 15q6-10 16-6-3 9-12 9z" fill="#1c8f78"/><circle cx="8.5" cy="8" r="2" fill="#fff" fill-opacity=".85"/>',
    man: '<circle cx="12" cy="7.5" r="5" fill="#ffb98a"/><path d="M3 22q0-9 9-9t9 9z" fill="#3b82f6"/>'
  };
  function face(m) { return window.Games.solve.face(m); }
  function ico(i) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[i] + '</svg>'; }
  function heap(n, i, top) { // ไม่เกิน top ชิ้น วาดครบ มากกว่านั้นวาดชิ้นเดียวกับตัวเลข
    return n <= (top || 10) ? '<div class="cs-it" style="--n:' + (n < 4 ? n : Math.min(5, Math.ceil(n / 2))) + '">' + rep(ico(i), n) + '</div>' : '<div class="cs-it cs-one" style="--n:2">' + ico(i) + '<b>' + n + '</b></div>';
  }
  function picture(q) {
    var bag = '<div class="cs-bx cs-bag">', flat = q.box === 'กล่อง' || q.box === 'แผ่น';
    function row(n, html, top) { return n <= (top || 5) ? rep(html, n) : rep(html, 2) + '<b>…</b>'; }
    var DRAW = {
      pile: function (p) { return heap(p[1], q.icon); },
      out: function (p) { return '<div class="cs-out">' + heap(p[1], q.icon) + '</div>'; },
      box: function (p) { return row(p[1], (flat ? '<div class="cs-bx">' : bag) + heap(p[2], q.icon, 9) + '</div>'); },
      give: function (p) { return row(p[1], '<div class="cs-out">' + heap(p[2], q.icon, 6) + '</div>', 3); },
      duo: function (p) { return row(p[1], bag + '<div>' + heap(p[2], 'red', 5) + heap(p[3], 'blue', 5) + '</div></div>'); },
      rack: function (p) { return '<div class="cs-bx">' + rep('<div class="cs-sh">' + row(p[2], '<b>' + p[3] + '</b>') + '</div>', Math.min(p[1], 3)) + (p[1] > 3 ? '<b>…</b>' : '') + '</div>'; },
      hand: function (p) { return row(p[1], '<div class="cs-bx cs-bag cs-out"><b>?</b></div>', 3); },
      share: function (p) { return row(p[1], bag + '<b>?</b></div>', 4); }
    };
    return '<div class="cs-pic" role="img" aria-label="ภาพจากเรื่อง">' + q.pic.map(function (p) {
      return '<div class="cs-pc' + (/^(out|give|hand)$/.test(p[0]) ? ' cs-o' : '') + '"><div>' + DRAW[p[0]](p) + '</div><small>' + p[p.length - 1] + '</small></div>';
    }).join('') + '</div>';
  }

  /* ---------- หน้าจอ ---------- */
  function sw(cls, body) { return '<button type="button" class="' + cls + '" role="switch" data-cs="aid" aria-checked="' + S.help + '">' + body + '<i></i></button>'; }
  function samples() { // ตัวอย่างใต้ชื่อระดับ จำนวนเครื่องหมายตรงกับที่เขียนบนปุ่ม และเลือกอันสั้นให้พอดีปุ่ม
    S.ex = LV.map(function (_, i) {
      var l = [], n = size(C, i, S.signs), k, q; for (k = 0; k < 80 && l.length < 8; k++) { q = make(C, i, S.signs); if (many(q.t.f) === n) l.push(show(q.t.f, q.v)); }
      return (l.length ? l : [show(q.t.f, q.v)]).map(function (t) { return i > 1 ? t.replace(/ /g, '') : t; }).sort(function (a, b) { return a.length - b.length; })[0];
    });
  }
  function start() {
    var on = picks(C, S.signs);
    return '<div class="u-pg u-narrow sv sv-start"><header><img src="assets/games/choose.svg" alt="" width="320" height="200"><div><h1>เลือกประโยคสัญลักษณ์</h1><p class="u-mut">อ่านเรื่อง แล้วเลือกอันที่ตรงให้ครบ รอบละ ' + C.round + ' ข้อ ไม่จับเวลา</p></div></header>' +
      '<div class="sv-fld" role="group" aria-label="เลือกเครื่องหมาย"><span>เลือกเครื่องหมาย <small>แตะได้หลายอัน</small></span><div class="cs-four">' + ALL.map(function (s) {
        var no = C.ops.indexOf(s) < 0;
        return '<button type="button" class="sv-sg sv-k' + P(s) + '" data-cs="g' + s + '" aria-pressed="' + (on.indexOf(s) >= 0) + '" aria-label="' + NAME[s] + '"' + (no ? ' disabled' : '') + '>' + s + '<small>' + (no ? 'เริ่ม ป.2' : NAME[s]) + '</small></button>';
      }).join('') + '</div></div>' +
      '<div class="sv-fld" role="group" aria-label="เลือกระดับ"><span>เลือก Level</span><div class="sv-three">' + LV.map(function (l, i) {
        return '<button type="button" class="sv-lv" data-cs="l' + i + '" aria-pressed="' + (S.lv === i) + '">' + l[1] + '<small>' + size(C, i, S.signs) + ' เครื่องหมาย</small><small>' + (i ? 'ถูกได้หลายอัน' : 'ถูกอันเดียว') + '</small><span' + (S.ex[i].length > 11 ? ' class="sv-long"' : '') + '>' + S.ex[i] + '</span></button>';
      }).join('') + '</div></div>' +
      sw('sv-sw', face(S.help ? 'yes' : 'idle') + '<span>ผู้ช่วย<small>วาดภาพจากเรื่องให้ดู</small></span>') +
      window.GameSay.foot('<button type="button" class="u-btn u-p u-wide sv-go" data-cs="go">เริ่มเล่น</button>') + '</div>';
  }
  function play() {
    var q = S.q, done = S.ph === 'done';
    function paint(t) { return t.replace(/[()]/g, '<u>$&</u>'); }
    var list = done ? rights().map(function (c) { return '<div class="cs-op cs-ok"><i>✓</i><span>' + paint(c.t) + ' <em>= ' + q.ans + '</em><small>' + c.why + '</small></span></div>'; }) : q.c.map(function (c, i) {
      return '<button type="button" class="cs-op' + (c.st ? ' cs-' + c.st : '') + '" data-cs="p' + i + '" aria-pressed="' + !!c.on + '"' + (c.st ? ' disabled' : '') + '><i>' + (c.st === 'no' ? '✕' : '✓') + '</i><span>' + paint(c.t) + '</span></button>';
    });
    var why = done && q.c.map(function (c, i) { return c.ok ? '' : '<button type="button" data-cs="w' + i + '" aria-pressed="' + (S.look === i) + '">' + c.t + '</button>'; }).join('');
    return '<div class="sv cs-play"><div class="sv-hud"><span class="u-pl">ข้อ <b>' + (S.i + 1) + '/' + C.round + '</b></span><span class="u-pl"><i>★</i> <b>' + S.stars.filter(Boolean).length + '</b></span>' + sw('u-btn sv-aid', 'ผู้ช่วย') + '<button type="button" class="u-btn" data-cs="set" aria-label="เลือก Level">Level</button></div>' +
      '<div class="cs-tale"><p>' + q.s.replace(/(\d+) /g, '<b>$1</b>\u00a0').replace('เท่าๆ กัน', 'เท่าๆ\u00a0กัน') + ' <span class="cs-ask">' + q.k + '</span></p>' + (S.help || done ? picture(q) : '') + '</div>' +
      '<div class="cs-ops' + (S.lv === 2 || done ? '' : ' cs-two') + (S.lv ? '' : ' cs-uno') + '">' + list.join('') + '</div>' + (done ? '<div class="cs-why"><span>อันที่ไม่ใช่ แตะดูเหตุผล</span>' + why + '</div>' : '') +
      '<div class="sv-say sv-' + S.mood + '" role="status">' + face(S.mood) + '<p>' + S.msg.replace(/(\d+) อัน/g, '$1\u00a0อัน') + '</p><button type="button" class="u-hb" data-cs="say" aria-label="อ่านให้ฟัง">' + window.UI.svg('sound') + '</button></div>' +
      window.GameSay.foot('<button type="button" class="u-btn u-p sv-go" data-cs="ok"' + (done || q.c.some(function (c) { return c.on; }) ? '' : ' disabled') + '>' + (done ? S.i + 1 < C.round ? 'ข้อถัดไป' : 'ดูผล' : 'ตรวจคำตอบ') + '</button>') + '</div>';
  }
  function end() {
    var n = S.stars.filter(Boolean).length, N = C.round;
    return '<div class="u-pg u-narrow sv sv-end">' + face('yes') + '<h1>' + (n === N ? 'เก่งมาก ถูกหมดทุกข้อ' : 'ครบ ' + N + ' ข้อแล้ว') + '</h1><div class="sv-stars" role="img" aria-label="ได้ ' + n + ' ดาว จาก ' + N + '">' + S.stars.map(function (_, i) { return '<i style="--i:' + i + '"' + (i < n ? '' : ' class="sv-o"') + '>★</i>'; }).join('') + '</div><p>ได้ <b>' + n + '</b> ดาว จาก ' + N + ' ข้อ</p>' +
      (S.miss.length ? '<div class="sv-again"><b>ข้อที่น่าลองอีกครั้ง</b>' + S.miss.slice(0, 3).map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div>' : '') +
      '<div class="sv-two"><button type="button" class="u-btn" data-cs="set">เลือก Level</button><button type="button" class="u-btn u-p" data-cs="go">เล่นอีกครั้ง</button></div></div>';
  }
  function draw() {
    var f = document.activeElement, k = f && f.getAttribute && f.getAttribute('data-cs'), at = S.scr + (S.scr === 'play' ? S.i + S.ph : '');
    env.render(S.scr === 'start' ? start() : S.scr === 'play' ? play() : end(), at === S.was); S.was = at;
    var app = document.getElementById('app'), b = k && app.querySelector('[data-cs="' + k + '"]');
    window.GameSay.bind(app, function () { if (S.scr === 'play') window.GameSay.tell(env, words()); });
    fit(app); if (b && !b.disabled) b.focus({ preventScroll: true });
  }
  function fitPic(app) { // ภาพต้องอยู่แถวเดียว ย่อจนพอดีกรอบ
    var p = app.querySelector('.cs-pic'), z = 20;
    function wide() { return [].reduce.call(p.children, function (w, c) { return w + c.offsetWidth + z * .9; }, 0) > p.clientWidth - 8; }
    if (p) { p.style.flexWrap = ''; do p.style.setProperty('--z', --z + 'px'); while (z > 8 && wide()); if (wide()) p.style.flexWrap = 'wrap'; }
  }
  function fit(app) { // ภาพพอดีกรอบ และประโยคสัญลักษณ์ต้องอยู่บรรทัดเดียว
    fitPic(app);
    [].forEach.call(app.querySelectorAll('.cs-op>span'), function (o) {
      o.style.fontSize = ''; var s = parseFloat(getComputedStyle(o).fontSize);
      while (s > 14 && o.scrollWidth > o.clientWidth + 1) o.style.fontSize = --s + 'px';
    });
  }
  function act(a) {
    var v = a.slice(1), c, q = S.q, m = S.msg, p = S.ph;
    if (a === 'go') begin();
    else if (a === 'set') { S.scr = 'start'; samples(); }
    else if (a === 'ok') check();
    else if (a === 'say') return window.GameSay.tell(env, words());
    else if (a === 'aid') S.help = KEEP.help = !S.help;
    else if (a.charAt(0) === 'l') S.lv = KEEP.lv = Number(v);
    else if (a.charAt(0) === 'p') pick(Number(v));
    else if (a.charAt(0) === 'w') { c = S.q.c[v]; S.look = Number(v); S.mood = 'hint'; S.msg = c.t + ' ไม่ใช่ เพราะ' + (/^\d/.test(c.why) ? ' ' : '') + c.why; }
    else if (a.charAt(0) === 'g') { // ต้องเหลืออย่างน้อยหนึ่งเครื่องหมาย
      var l = picks(C, S.signs), has = l.indexOf(v) >= 0;
      if (has && l.length === 1) return;
      S.signs = KEEP.signs = has ? S.signs.filter(function (s) { return s !== v; }) : S.signs.concat(v); samples();
    }
    draw();
    if (S.scr !== 'play') window.GameSay.hush(); // อ่านเองหลังกด: ข้อใหม่กับเฉลยอ่านครบ นอกนั้นอ่านเฉพาะคำบอก
    else if (S.q !== q || S.ph !== p) window.GameSay.auto(env, words());
    else if (S.msg !== m || a.charAt(0) === 'w') window.GameSay.auto(env, S.msg);
  }
  function words() { // เสียง: เรื่องกับคำบอก ข้อที่จบแล้วอ่านทุกอันที่ถูกพร้อมเหตุผล
    if (S.ph !== 'done') return [S.q.s, S.q.k, S.msg];
    return S.look >= 0 ? [S.msg] : rights().reduce(function (l, c) { return l.concat(c.t + ' = ' + S.q.ans, c.why); }, [S.msg]);
  }
  document.addEventListener('click', function (ev) {
    if (!env || !env.alive() || !ev.target.closest) return;
    var b = ev.target.closest('[data-cs]'); if (b && !b.disabled) act(b.getAttribute('data-cs'));
  });

  var G = function (app, e) {
    if (!env) window.addEventListener('resize', function () { if (env.alive()) fit(document); });
    env = e; C = e.cfg;
    S = { scr: 'start', help: KEEP.help, lv: KEEP.lv, signs: KEEP.signs.slice() };
    if (!picks(C, S.signs).length) S.signs = [C.ops.charAt(0)];
    samples(); draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (e.alive()) fit(document); });
  };
  G.ui = true;
  G.make = make;
  G.kit = { make: function (c, lv, signs, past) { return make(c, lv, signs, past, true); }, tree: tree, val: val, ops: ops, size: size, picks: picks, mix: mix, P: P, picture: picture, fitPic: fitPic, LV: LV, NAME: NAME, ALL: ALL }; // ใช้ใน problem.js ด้วย
  // check-site.js: ลองสุ่มทุกระดับกับเครื่องหมายทุกแบบ และดูว่าทุกตัวเลือกกับทุกคำในเรื่องครบ
  G.check = function (c) {
    var bad = [], list = String(c.ops || '').split('');
    if (!list.length || list.some(function (o) { return ALL.indexOf(o) < 0; })) return ['ops ต้องเป็น + − × ÷'];
    if (!(c.round > 0) || !(c.tries > 0)) return ['round และ tries ต้องมากกว่า 0'];
    (c.stories || []).forEach(function (t) {
      t.yes.concat(t.no).forEach(function (e) { if (many(e[0]) > 1 && e[0].split('(').length !== many(e[0])) bad.push(t.f + ': ' + e[0] + ' วงเล็บไม่ครบ'); });
      if (!t.yes[0] || t.yes[0][0] !== t.f || t.yes[0][2]) bad.push(t.f + ': yes ข้อแรกต้องเป็น f');
      if (t.icon && !ICON[t.icon]) bad.push(t.f + ': ไม่มีรูป ' + t.icon);
    });
    c.items.forEach(function (x) { if (!ICON[x.id]) bad.push('items ไม่มีรูป ' + x.id); });
    LV.forEach(function (l, lv) {
      var L = (c.levels || {})[l[0]] || {};
      if (!L.desc || !(L.choices > 2) || !L.right) { bad.push(l[0] + ': ต้องมี desc choices และ right'); return; }
      for (var m = 1; m < 1 << list.length; m++) {
        var signs = list.filter(function (_, i) { return m >> i & 1; }), seen = {}, past = [], n, q, ok;
        try {
          for (n = 0; n < 20; n++) {
            q = make(c, lv, signs, past); past.push(q); seen[q.s] = 1;
            ok = q.c.filter(function (x) { return x.ok; }).length;
            if (!ok || q.c.length - ok < 2 || !lv && ok !== 1) throw new Error('ตัวเลือกไม่ครบ ' + q.s);
            if (/[{}]|undefined|NaN/.test(q.s + q.k + JSON.stringify(q.pic) + JSON.stringify(q.c.map(function (x) { return x.why; })))) throw new Error('คำในเรื่องไม่ครบ ' + q.s);
          }
          if (Object.keys(seen).length < 5) throw new Error('สุ่มได้แค่ ' + Object.keys(seen).length + ' โจทย์');
        } catch (x) { bad.push(l[0] + ' ' + signs.join('') + ': ' + x.message); }
      }
    });
    return bad;
  };
  (window.Games = window.Games || {}).choose = G;
})();
