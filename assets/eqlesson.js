/* บทสอนย้ายข้าง ก่อนหน้าเลือกระดับของเกมย้ายข้างสมการ เปิดเองครั้งแรก ข้ามได้ แล้วเปิดดูใหม่ได้จากปุ่ม "วิธีย้ายข้าง"
   1 บวกกับลบ  แบ่ง 10 เหรียญ → ลาก + 3 ข้ามไปเป็น − 3 → ลากกลับมาเป็น + 3 → หา x
   2 คูณกับหาร แบ่ง 12 เหรียญใส่กล่องเท่าๆ กัน → ลาก × 3 ข้ามไปเป็น ÷ 3 → ลากกลับ → หา x
   3 ทุกเครื่องหมาย 2 × x + 3 = 11 ย้ายบวกลบก่อน แล้วค่อยคูณหาร
   ข้อหา x ใช้ภาพ การลาก และการตรวจของเกมเอง · ลำดับบทของแต่ละชั้นอยู่ใน data/games/equation.json (lessons) */
(function () {
  'use strict';
  var KEY = 'eqLesson:', NAME = { pm: 'บวกกับลบ', md: 'คูณกับหาร', all: 'ทุกเครื่องหมาย' }, ST = 'coin', HOW = 'แตะค้างไว้ แล้วลากข้าม = ไปอีกฝั่ง';
  var env, RR, CFG, L = null, E, G, Rnd = window.Rnd;
  function n(a, b) { return Rnd.n(a, b); }
  function say(l) { if (window.GameSay.on()) env.speak(window.GameSay.list([].concat(l))); }
  function go(id) { L = { id: id, at: id === 'all' ? 'quiz' : 'pick', a: 0, b: 0, i: -1, anim: false, end: false }; if (id === 'all') quiz(); draw(); talk(); }
  function to(at) { L.at = at; L.anim = true; draw(); talk(); }

  /* ---------- ข้อหา x: ใช้ของเกมทั้งหมด R ตัวนี้แทนโครงรอบละ 5 ข้อ ---------- */
  function quiz() {
    var T = G.tools, id = L.id, R = { cfg: CFG, L: { same: 0, pic: ST }, S: { i: 0 }, num: '', tries: 0, lock: false, msg: '', yes: false, pad: RR.pad,
      draw: draw, say: say, step: function (m) { R.tries = 0; R.num = ''; R.msg = m || ''; R.yes = !!m; draw(); say([m].concat(G.def.tell(R.q, R))); },
      wrong: function (m) { R.tries++; R.msg = m; R.yes = false; draw(); say(m); }, right: function (m) { R.lock = true; R.msg = m; R.yes = true; L.end = true; draw(); say([R.q.tale.end, m]); } }, k, t, x, ops;
    if (id === 'pm') { k = Rnd.of(['+', '−']); t = n(2, 4); x = k === '+' ? n(2, 6) : n(t + 2, 9); ops = [{ k: k, n: t }]; }
    else if (id === 'md') { ops = [{ k: '×', n: n(2, 4), w: 'post' }]; x = n(2, 4); }
    else { t = n(2, 3); x = n(2, t === 3 ? 3 : 4); ops = [{ k: '×', n: t, w: 'pre' }, { k: '+', n: n(2, 4) }]; }
    R.q = T.build(R, ops, x, ST, false); L.R = R; L.at = 'quiz';
  }

  /* ---------- ภาพของบท 1 และ 2 (ยังไม่มี x) ---------- */
  function sc(g, body) { return E.defs(ST) + g.sign + body; }
  function bits(l, cls) { return l.map(function (p) { return E.thing(p, cls); }).join(''); }
  function hold(i, l, n, sign, cls, g, held) { // ของที่ล้อมกรอบไว้แล้วลากได้
    var a = Math.min.apply(0, l.map(function (p) { return p[0]; })), b = Math.max.apply(0, l.map(function (p) { return p[0]; }));
    return { cx: (a + b) / 2, cy: l[0][1], html: E.R(a - 27, l[0][1] - 50, b - a + 54, 150, '#fff', 0, 'opacity="0"') + E.wrap(l, cls !== 'eqt-m' ? 'eqt-add eqt-b' + i : held ? 'eqt-held' : 'eqt-cut') + bits(l, cls === 'eqt-m' ? 'eqt-ghost' : '') + E.T((a + b) / 2, g.bot + 44, sign + ' ' + n, cls) };
  }
  function grab(i, h) { return '<g class="eqt-grab" data-i="' + i + '">' + h.html + '</g>'; }
  function lift(h) { return '<g id="eqmv" class="eqt-mv">' + h.html + '</g>'; }
  function split(mode) { // บท 1: 10 เหรียญ แบ่งเป็น a กับ b · i = กล่องที่ย้าย
    var g = E.geo(10, 1, 20, 62), A = g.cell(false, 10, 10), B = g.cell(true, 10, 10), s = '', mv = null, p = [A.slice(0, L.a), A.slice(L.a)], N = [L.a, L.b], i = L.i, h, t;
    if (L.at === 'pick') return { g: g, html: sc(g, bits(A) + bits(B)) };
    if (L.at === 'plus' || L.at === 'again') {
      p.forEach(function (l, j) { h = hold(j, l, N[j], '+', 'eqt-n', g); if (mode && j === i) { if (mode === 'over') h = hold(j, l, N[j], '−', 'eqt-m', g, true); t = B.slice(0, N[j]); mv = { bx: h.cx, by: h.cy, tx: E.mid(t), ty: h.cy }; mv.html = lift(h); } else s += L.at === 'again' ? h.html : grab(j, h); });
      s += (mode === 'over' ? E.wrap(B.slice(0, N[i]), 'eqt-cut') : '') + bits(B);
    } else { // ย้ายไปแล้ว: a = 10 − b
      t = B.slice(0, N[i]); h = hold(i, t, N[i], '−', 'eqt-m', g); s += E.wrap(p[1 - i], 'eqt-add eqt-b' + (1 - i)) + bits(p[1 - i]) + E.T(E.mid(p[1 - i]), g.bot + 44, N[1 - i], 'eqt-n');
      if (mode) { if (mode === 'over') h = hold(i, t, N[i], '+', 'eqt-p', g); mv = { bx: h.cx, by: h.cy, tx: E.mid(p[i]), ty: h.cy }; mv.html = lift(h); s += E.wrap(p[i], 'eqt-gone') + bits(B); }
      else s += E.wrap(t, 'eqt-cut') + grab(i, { html: h.html + t.map(E.slash).join('') }) + bits(B.slice(N[i])) + E.T(E.mid(B.slice(N[i])), g.bot + 44, N[1 - i], 'eqt-n');
    }
    return { g: g, html: sc(g, s + (mv ? mv.html : '')), mv: mv };
  }
  function pile(rows, top, low) { var g = E.geo(12, rows, top, low); g.w = g.W + 32; g.R0 = 16; g.L1 = 16 + g.W; return g; }
  function share(mode) { // บท 2: 12 เหรียญ แบ่ง b กล่อง กล่องละ a
    var g, C, s, mv = null, all = 12, k, h, x;
    if (L.at === 'pick' || L.at === 'deal') { // กองเดียว ยังไม่มีสองข้าง
      C = pile(1, 6, 6).cell(true, all, all); if (L.at === 'pick') return { g: pile(1, 6, 6), html: E.defs(ST) + bits(C) };
      g = pile(2, 74, 10); // เหรียญเรียงแถวเดียวอยู่ข้างบน แล้วแจกลงกล่องทีละเหรียญ
      return { g: g, html: E.defs(ST) + E.plates(ST, g, true, L.b, L.a, { from: L.anim ? C : null, gap: 260 }) };
    }
    g = E.geo(10, 3, 66, 60); C = g.cell(true, all, all); s = ''; x = E.plates(ST, g, false, L.b, L.a, {}); k = g.L1 - g.W / 2;
    var one = g.cell(false, L.a, L.a), un = E.wrap(one, 'eqt-x1') + bits(one) + E.T(E.mid(one), g.bot + 44, L.a, 'eqt-n');
    if (L.at === 'times' || L.at === 'again') {
      if (!mode) s = (L.at === 'again' ? '<g>' : '<g class="eqt-grab" data-i="1">') + E.R(g.L1 - g.W, 0, g.W, g.h, '#fff', 0, 'opacity="0"') + x + E.T(k, g.bot + 44, L.a + ' × ' + L.b, 'eqt-n') + '</g>';
      else { h = E.group(ST, '×', L.b, k - (L.b * E.S + 8) / 2, g.top + 50, mode === 'over'); mv = { bx: h.cx, by: h.cy, tx: g.R0 + g.W / 2, ty: h.cy }; s = un; }
      s += bits(C);
    } else {
      s = un;
      if (!mode) s += '<g class="eqt-grab" data-i="1">' + E.R(g.R0, 0, g.W, g.h, '#fff', 0, 'opacity="0"') + E.plates(ST, g, true, L.b, L.a, { from: L.anim ? C : null, dim: true }) + E.T(g.R0 + g.W / 2, g.bot + 44, '12 ÷ ' + L.b, 'eqt-m') + '</g>';
      else { h = E.group(ST, '÷', L.b, g.R0 + g.W / 2 - (L.b * E.S + 8) / 2, g.top + 50, mode === 'over'); mv = { bx: h.cx, by: h.cy, tx: k, ty: h.cy }; s += bits(C); }
    }
    return { g: g, html: sc(g, s + (mv ? lift(h) : '')), mv: mv };
  }
  function pic(mode) { return L.id === 'pm' ? split(mode) : share(mode); }

  /* ---------- คำพูดของแต่ละขั้น ---------- */
  function words() {
    var a = L.a, b = L.b, m = L.id === 'pm' ? [a, b][L.i] : b, r = L.id === 'pm' ? [a, b][1 - L.i] : a;
    if (L.id === 'pm') return {
      pick: ['ทั้งสองข้างมี 10 เหรียญเท่ากัน อยากแบ่งข้างซ้ายเป็นเท่าไรดี'],
      plus: ['แบ่ง 10 เป็น ' + a + ' กับ ' + b + ' รวมกันยังเท่ากับ\u00a010', 'จับกล่องไหนก็ได้ แล้วลากข้าม = ไปอีกฝั่ง'],
      minus: ['จากบวก ย้ายไปเป็นลบ', '+ ' + m + ' กลายเป็น − ' + m + ' ข้างขวาเอาออก ' + m + ' เหรียญ เหลือ ' + r + ' เท่ากับข้างซ้าย', 'ลองลาก − ' + m + ' กลับมาดูสิ'],
      again: ['จากลบ ย้ายไปเป็นบวก', '− ' + m + ' กลับมาเป็น + ' + m + ' ทั้งสองข้างมี 10 เท่ากันเหมือนเดิม']
    }[L.at];
    return {
      pick: ['มี 12 เหรียญ อยากแบ่งใส่กี่กล่องดี ต้องได้เท่ากันทุกกล่อง'],
      deal: ['หาร คือแบ่งให้เท่าๆ กัน', '12 ÷ ' + b + ' = ' + a + ' แบ่ง 12 เหรียญ ใส่ ' + b + ' กล่อง ได้กล่องละ ' + a + ' เหรียญ'],
      times: ['กล่องละ ' + a + ' เหรียญ มี ' + b + ' กล่อง รวมเป็น\u00a012', 'จับ × ' + b + ' แล้วลากข้าม = ไปอีกฝั่ง'],
      minus: ['จากคูณ ย้ายไปเป็นหาร', '× ' + b + ' กลายเป็น ÷ ' + b + ' แบ่ง 12 เป็น ' + b + ' กล่อง ดูกล่องเดียว มี ' + a + ' เท่ากับข้างซ้าย', 'ลองลาก ÷ ' + b + ' กลับมาดูสิ'],
      again: ['จากหาร ย้ายไปเป็นคูณ', '÷ ' + b + ' กลับมาเป็น × ' + b + ' ทั้งสองข้างมี 12 เท่ากันเหมือนเดิม']
    }[L.at];
  }
  function talk() { if (L.at === 'quiz') return say(L.id === 'all' ? ['ย้ายบวกลบก่อน แล้วค่อยย้ายคูณหาร'].concat(G.def.tell(L.R.q, L.R)) : G.def.tell(L.R.q, L.R)); say(words()); }

  /* ---------- หน้าจอ ---------- */
  function tile(i, t) { return '<button type="button" class="eq-m" data-ra="m' + i + '" aria-label="ย้าย ' + t + '">' + t + '</button>'; }
  function sum() { // สมการของขั้นนี้ อยู่คู่กับภาพเสมอ
    var a = L.a, b = L.b, m = [a, b][L.i], r = [a, b][1 - L.i], slot = '<span class="eq-slot" data-t="วางตรงนี้">วางตรงนี้</span>', l, z, pm = L.id === 'pm';
    if (L.at === 'pick' && !pm || L.at === 'deal') return L.at === 'deal' ? '<div class="eq-bar"><span class="eq-t">12 ÷ ' + b + ' = ' + a + '</span></div>' : '';
    if (L.at === 'pick') { l = '10'; z = '10'; }
    else if (L.at === 'plus') { l = tile(0, '+ ' + a) + tile(1, '+ ' + b); z = '<span>10</span>' + slot; }
    else if (L.at === 'times') { l = '<span>' + a + '</span>' + tile(1, '× ' + b); z = '<span>12</span>' + slot; }
    else if (L.at === 'minus') { l = '<span>' + (pm ? r : a) + '</span>' + slot; z = '<span>' + (pm ? 10 : 12) + '</span>' + tile(pm ? L.i : 1, (pm ? '− ' + m : '÷ ' + b)); }
    else { l = pm ? a + ' + ' + b : a + ' × ' + b; z = pm ? '10' : '12'; }
    return '<div class="eq-bar' + (L.at === 'again' ? ' eq-win' : '') + '"><span class="eq-t eq-s">' + l + '</span><b class="eq-e">=</b><span class="eq-t eq-s">' + z + '</span></div>';
  }
  function btn(a, t, main) { return '<button type="button" class="u-btn' + (main ? ' u-p' : '') + '" data-el="' + a + '">' + t + '</button>'; }
  function foot() {
    var ord = CFG.lessons, nx = ord[ord.indexOf(L.id) + 1], use = nx && (!CFG.use || CFG.use.indexOf(nx) >= 0), pm = L.id === 'pm', i;
    if (L.at === 'pick') { var o = ''; if (pm) for (i = 1; i < 10; i++) o += btn('p' + i, i + ' + ' + (10 - i)); else [2, 3, 4].forEach(function (k) { o += btn('p' + k, k + ' กล่อง'); }); return '<div class="eq-pick' + (pm ? '' : ' eq-p3') + '">' + o + '</div>'; }
    if (L.at === 'quiz') return L.end ? '<div class="u-bs">' + btn('new', 'ลองอีกข้อ') + (nx ? btn('t' + nx, 'บทต่อไป: ' + NAME[nx], use) : '') + '<button type="button" class="u-btn' + (use ? '' : ' u-p') + '" data-rg="set">ไปเล่นเกม</button></div>' :
      L.R.q.pend ? '<button type="button" class="u-btn u-p u-wide" data-el="ok">ตรวจคำตอบ</button>' : '';
    if (L.at === 'plus' || L.at === 'times') return '<div class="u-bs">' + btn('t' + L.id, 'แบ่งใหม่') + '</div>';
    if (L.at === 'deal') return '<div class="u-bs">' + btn('t' + L.id, 'แบ่งใหม่') + btn('eq', 'ต่อไป', true) + '</div>';
    if (L.at === 'again') return '<div class="u-bs">' + btn('t' + L.id, 'แบ่งใหม่') + btn('quiz', 'ลองหา x', true) + '</div>';
    return '';
  }
  function draw() {
    var q = L.at === 'quiz', w = q ? null : words(), p = q ? null : pic(''), R = L.R, ord = CFG.lessons;
    env.render('<div class="u-pg u-play eq-les"><div class="u-hd u-mh"><h1>วิธีย้ายข้าง</h1><button type="button" class="u-btn" data-rg="set">ข้ามไปเลือก Level</button></div>' +
      '<nav class="u-pick u-three" aria-label="บทสอน">' + ord.map(function (k, i) { return '<button type="button" data-el="t' + k + '" aria-pressed="' + (k === L.id) + '"><b>' + (i + 1) + '. ' + NAME[k] + '</b></button>'; }).join('') + '</nav>' +
      '<div class="u-lu"><h1 class="u-sa"><button type="button" class="u-hb" data-el="say" aria-label="อ่านให้ฟัง">' + window.UI.svg('sound') + '</button><span>' + (q ? G.def.ask(R.q, R) : w[0]) + '</span></h1>' +
      (q ? G.def.view(R.q, R) + '<p class="u-sg' + (R.yes ? ' u-yes' : R.msg ? ' rg-no' : '') + '" role="status"><span>' + (R.msg || G.def.tip(R.q, R)) + '</span></p>' :
        sum() + '<section class="u-card eq-toys eq-coin">' + E.svg('eqt', p.g, p.html, w.join(' ')) + '</section>' + (w[1] ? '<p class="eq-cap eq-mid" role="status"><span>' + (L.tip ? '<mark>' + HOW + '</mark>' : w.slice(1).join('<br>')) + '</span></p>' : '')) +
      foot() + window.GameSay.box() + '</div></div>', true);
    L.anim = L.tip = false;
    var app = document.getElementById('app'); window.GameSay.bind(app, talk);
    if (q) return G.def.bind(app, R);
    if (L.at === 'plus' || L.at === 'times' || L.at === 'minus') pull(app);
  }
  function pull(app) {
    var v = document.getElementById('eqt'), mv = null, back = L.at === 'minus', md = L.id === 'md', eq = pic('').g.eq;
    function num(i) { return md ? L.b : [L.a, L.b][i]; }
    function show(m) { var p = pic(m); E.fill(v, p.html); mv = p.mv; }
    E.pull(app, { svg: v, eq: eq, can: function () { return true; }, dir: function () { return back ? -1 : 1; },
      text: function (i, over) { return (over !== back ? md ? '÷ ' : '− ' : md ? '× ' : '+ ') + num(i); },
      start: function (i) { L.i = i; show('up'); }, turn: function (i, over) { show(over ? 'over' : 'up'); }, mv: function () { return mv; },
      drop: function (i) { L.i = i; to(back ? 'again' : 'minus'); }, back: function () { show(''); }, tap: hint });
  }
  function hint() { L.tip = true; draw(); say(HOW); } // แตะเฉยๆ บอกให้ลาก
  function key(d) { var R = L.R; R.num = d === 'x' ? R.num.slice(0, -1) : (R.num === '0' ? '' : R.num) + d; if (R.num.length > 3) R.num = R.num.slice(0, 3); if (R.yes) R.msg = ''; draw(); }
  function on() { return L && env && env.alive() && document.querySelector('.eq-les'); }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !on()) return;
    var c = e.target.closest('[data-ra]'), b = e.target.closest('[data-el]'), a = b && b.getAttribute('data-el'), R = L.R, r;
    if (c) {
      r = c.getAttribute('data-ra');
      if (L.at === 'quiz') return R.lock ? null : /^k[\dx]$/.test(r) ? key(r.charAt(1)) : G.def.act(r, R, c, e);
      if (!e.detail) { L.i = Number(r.slice(1)); return to(L.at === 'minus' ? 'again' : 'minus'); } // แป้นพิมพ์ (Enter) ย้ายได้เลย
      return hint();
    }
    if (!a) return;
    if (a === 'say') return L.at === 'quiz' ? env.speak(window.GameSay.list(G.def.tell(R.q, R))) : env.speak(window.GameSay.list(words()));
    if (a === 'ok') return G.def.check(R.q, R);
    if (a === 'eq') return to('times');
    if (a === 'quiz' || a === 'new') { L.end = false; quiz(); draw(); return talk(); }
    if (a.charAt(0) === 't') return go(a.slice(1));
    if (a.charAt(0) === 'p') { r = Number(a.slice(1)); if (L.id === 'pm') { L.a = r; L.b = 10 - r; return to('plus'); } L.b = r; L.a = 12 / r; return to('deal'); }
  });
  document.addEventListener('keydown', function (e) { // แป้นพิมพ์จริงบนคอม
    if (!on() || L.at !== 'quiz' || L.R.lock || !L.R.q.pend || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) { e.preventDefault(); key(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); key('x'); }
    else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('a,button:not([data-ra])'))) { e.preventDefault(); G.def.check(L.R.q, L.R); }
  });

  window.EqLesson = {
    label: 'วิธีย้ายข้าง',
    first: function (e) { try { return !localStorage.getItem(KEY + (e.who || '')); } catch (x) { return false; } },
    open: function (e, R, cfg) {
      env = e; RR = R; CFG = cfg; E = window.EqToys; G = window.Games.equation; try { localStorage.setItem(KEY + (e.who || ''), '1'); } catch (x) { /* จำไม่ได้ก็ดูได้ */ }
      go(CFG.lessons[0]);
    }
  };
})();
