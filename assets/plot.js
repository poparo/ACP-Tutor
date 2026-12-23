// พล็อตกราฟ Graph Plotter: กราฟแท่ง → กราฟเส้น → จุดพิกัด เด็กลากเองบนกราฟ แล้วระดับยากอ่านค่าจากกราฟที่ตัวเองทำ
// เรื่อง หน่วย สเกลแกน และจำนวนข้อมูล อยู่ใน data/games/plot.json · ค่าทุกค่าเก็บเป็นจำนวนขีด (n) × ค่าต่อขีด (q.snap)
(function () {
  'use strict';
  var Rnd = window.Rnd, th = Rnd.th, W = 340, L0 = 48, TOP = 26, HUE = ['#4f9be8', '#f5a742', '#5bbf7a', '#e46a8b', '#9b7be0'], ABC = 'ABCDE';
  function val(q, n) { return n * q.snap; }
  function table(R) { // กราฟแท่งและกราฟเส้น
    var L = R.L, step = Rnd.of(L.steps), st = Rnd.of(R.cfg.stories.filter(function (x) { return !x.max || step * L.ticks <= x.max; })), // เรื่องที่ค่ายังสมจริงกับสเกลนี้
      k = L.half ? 2 : 1, max = L.ticks * k, n = L.n, at = Rnd.n(0, st.items.length - n), v = [], i, it, a, b, d;
    it = L.kind === 'bar' ? Rnd.mix(st.items).slice(0, n) : st.items.slice(at, at + n); // กราฟเส้นต้องเรียงตามเวลา
    for (i = 0; i < n; i++) v.push(Rnd.n(1, max));
    if (st.up) v.sort(function (x, y) { return x - y; });
    if (v.some(function (x, j) { return v.indexOf(x) !== j; })) return null;
    if (L.half && v.filter(function (x) { return x % 2; }).length < 2) return null; // มีค่าที่อยู่กลางช่องอย่างน้อย 2 ค่า
    var q = { kind: L.kind, title: st.title, unit: st.unit, names: it.map(function (x) { return x.name || x; }), pics: it.map(function (x) { return x.pic || ''; }), v: v, per: step, snap: step / k, k: k, ticks: L.ticks, pic: !!L.pic, show: L.show || 0, step: 0 };
    q.at = v.map(function (x, j) { return j < q.show ? x : 0; }); q.on = q.show;
    if (L.ask) {
      if (q.kind === 'bar') { a = Rnd.mix([0, 1, 2, 3].slice(0, n)); b = a[1]; a = a[0]; if (v[a] < v[b]) { i = a; a = b; b = i; } q.op = Rnd.of(['diff', 'sum']); d = q.op === 'sum' ? v[a] + v[b] : v[a] - v[b]; }
      else { b = Rnd.n(0, n - 2); a = b + 1; q.op = v[a] > v[b] ? 'up' : 'down'; d = Math.abs(v[a] - v[b]); }
      q.a = a; q.b = b; q.ans = d * q.snap;
    }
    q.key = [st.title, v.join(), step].join();
    return q;
  }
  function point(R) {
    var L = R.L, f = Rnd.of(L.forms), m = L.grid, step = Rnd.of(L.steps || [1]), P = [], i, a, b, c, d, w, h;
    function r() { return [Rnd.n(0, m), Rnd.n(0, m)]; }
    var q = { kind: 'point', form: f, ticks: m, per: step, snap: step, k: 1, walk: !!L.walk, step: 0, fix: [] };
    if (f === 'place') {
      for (i = 0; i < L.n; i++) P.push([Rnd.n(1, m), Rnd.n(1, m)]);
      if (P.some(function (p, j) { return p[0] === p[1] || P.some(function (o, z) { return z !== j && Math.abs(o[0] - p[0]) + Math.abs(o[1] - p[1]) < 3; }); })) return null; // จุดไม่ชิดกันเกินไป และสลับแกนแล้วต้องไม่ใช่จุดเดิม
      q.v = P; q.names = ABC.slice(0, L.n).split('');
    } else if (f === 'read') {
      a = r(); if (a[0] === a[1]) return null; q.fix = [a]; q.v = []; q.names = [];
    } else {
      a = r(); w = Rnd.n(2, m) * Rnd.of([1, -1]); h = Rnd.n(2, m) * Rnd.of([1, -1]); i = f === 'para' ? Rnd.of([-3, -2, -1, 1, 2, 3]) : 0; // para = เอียงไป i ช่อง
      b = [a[0] + w, a[1]]; c = [b[0] + i, a[1] + h]; d = [a[0] + i, a[1] + h];
      if ([b, c, d].some(function (p) { return p[0] < 0 || p[1] < 0 || p[0] > m || p[1] > m; }) || Math.abs(w) === Math.abs(h)) return null;
      q.fix = [a, b, c]; q.v = [d]; q.names = ['D'];
    }
    q.at = q.v.map(function () { return q.walk ? [0, 0] : null; }); q.on = 0;
    q.key = f + q.fix.join() + '/' + q.v.join() + step;
    return q;
  }
  function make(R) { return Rnd.draw(function () { return R.L.kind === 'point' ? point(R) : table(R); }, 'plot ' + R.L.desc); }
  /* ---------- ภาพ ---------- */
  function geo(q) {
    if (q.kind === 'point') { var c = 288 / q.ticks; return { c: c, top: TOP, x0: 36, y0: TOP + 288, H: TOP + 288 + (q.walk || !q.v.length ? 34 : 76), tray: function (i) { return [36 + 288 * (i + .5) / q.v.length, TOP + 288 + 54]; } }; }
    var u = q.k > 1 ? 30 : 23, n = q.v.length, w = (W - L0 - 8) / n, top = q.pic ? 46 : TOP; // เผื่อที่ให้ตัวเลขเหนือจุด
    return { c: u / q.k, x0: L0, y0: top + u * q.ticks, H: top + u * q.ticks + (q.pics[0] ? 58 : 36), top: top, w: w, x: function (i) { return L0 + w * (i + .5); } };
  }
  function t(x, y, s, at, cls) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (at || 'middle') + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + s + '</text>'; }
  function path(d, cls) { return '<path d="' + d + '" class="' + cls + '"/>'; }
  function hue(i) { return ' style="--c:' + HUE[i % 5] + '"'; }
  function dot(x, y, i, cls) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="9"' + hue(i) + ' class="pl-dot ' + (cls || '') + '"/>'; }
  function moved(q, i) { return q.kind === 'point' ? !!q.at[i] && !(q.walk && !q.at[i][0] && !q.at[i][1]) : q.at[i] > 0; }
  function axes(q, g) {
    var s = '', i, right = W - (q.kind === 'point' ? 16 : 8);
    for (i = 0; i <= q.ticks; i++) {
      var y = g.y0 - i * g.c * q.k;
      s += path('M' + g.x0 + ' ' + y + 'H' + right, 'pl-g') + t(g.x0 - 7, y + 6, th(i * q.per), 'end', 'pl-n');
      if (q.k > 1 && i < q.ticks) s += path('M' + g.x0 + ' ' + (y - g.c) + 'H' + right, 'pl-g pl-half');
      if (q.kind === 'point') s += path('M' + (g.x0 + i * g.c) + ' ' + TOP + 'V' + g.y0, 'pl-g') + (i ? t(g.x0 + i * g.c, g.y0 + 20, i * q.per, 'middle', 'pl-n') : '');
    }
    s += path('M' + g.x0 + ' ' + (g.top - 8) + 'V' + g.y0 + 'H' + right, 'pl-ax');
    return s + (q.kind === 'point' ? t(g.x0, 11, 'y') + t(W - 7, g.y0 + 6, 'x') : t(6, 14, 'จำนวน (' + q.unit + ')', 'start'));
  }
  function body(q, R) { // ส่วนที่เปลี่ยนระหว่างลาก
    var g = geo(q), s = '', i, x, y, p, help = R.tries > 1 && !R.yes && !q.step;
    function xy(p) { return [g.x0 + p[0] * g.c, g.y0 - p[1] * g.c]; }
    if (q.kind === 'point') {
      var F = q.fix.map(xy);
      if (F.length > 1) s += path('M' + F.concat(q.at[0] && R.lock ? [xy(q.at[0])] : []).join('L') + (q.at[0] && R.lock ? 'Z' : ''), 'pl-line');
      F.forEach(function (p, i) { s += dot(p[0], p[1], 0) + t(p[0] + (p[0] > W - 40 ? -13 : 13), p[1] - 9, ABC[i], p[0] > W - 40 ? 'end' : 'start', 'pl-b'); });
      q.v.forEach(function (v, i) {
        p = q.at[i] ? xy(q.at[i]) : g.tray(i);
        if (help) { var z = xy(v); s += '<circle cx="' + z[0] + '" cy="' + z[1] + '" r="13" class="pl-hint"/>'; }
        if (q.walk) s += path('M' + g.x0 + ' ' + g.y0 + 'H' + p[0], 'pl-walk') + path('M' + p[0] + ' ' + g.y0 + 'V' + p[1], 'pl-walk pl-up');
        s += dot(p[0], p[1], F.length ? 1 : i, moved(q, i) ? '' : 'pl-wait') + t(p[0] + (p[0] > W - 40 ? -13 : 13), p[1] - 9, q.names[i], p[0] > W - 40 ? 'end' : 'start', 'pl-b');
      });
      return s;
    }
    if (q.kind === 'line') { // ลากเส้นเชื่อมเฉพาะจุดที่วางแล้วและอยู่ติดกัน
      for (i = 1; i < q.at.length; i++) if (q.at[i] && q.at[i - 1]) s += path('M' + g.x(i - 1) + ' ' + (g.y0 - q.at[i - 1] * g.c) + 'L' + g.x(i) + ' ' + (g.y0 - q.at[i] * g.c), 'pl-line');
    }
    q.at.forEach(function (n, i) {
      x = g.x(i); y = g.y0 - n * g.c; var hw = g.w * .3, up = moved(q, i);
      if (help && n !== q.v[i]) s += path('M' + (x - g.w * .45) + ' ' + (g.y0 - q.v[i] * g.c) + 'h' + g.w * .9, 'pl-hint');
      if (q.kind === 'bar') s += up ? '<rect x="' + (x - hw) + '" y="' + y + '" width="' + 2 * hw + '" height="' + n * g.c + '"' + hue(i) + ' class="pl-bar"/>' : '<rect x="' + (x - hw) + '" y="' + (g.y0 - g.c * q.k) + '" width="' + 2 * hw + '" height="' + g.c * q.k + '" class="pl-none"/>';
      else if (up) s += path('M' + x + ' ' + g.y0 + 'V' + y, 'pl-drop');
      if (!q.step) s += dot(x, y, q.kind === 'bar' ? i : 0, up ? '' : 'pl-wait');
      else if (q.kind === 'line') s += dot(x, y, 0, i === q.a || i === q.b ? '' : 'pl-dim');
      if (up && q.pic && !q.step) s += t(x, y - 13, th(val(q, n)), 'middle', 'pl-b');
    });
    return s;
  }
  function graph(q, R) {
    var g = geo(q), s = axes(q, g), name = q.kind === 'point' ? 'ตารางพิกัด ' : (q.kind === 'bar' ? 'กราฟแท่ง ' : 'กราฟเส้น ') + q.title + ' ', live = !q.step && q.v.length;
    if (q.kind !== 'point') q.names.forEach(function (n, i) { s += t(g.x(i), g.y0 + 28, n, 'middle', 'pl-n') + (q.pics[i] ? t(g.x(i), g.y0 + 51, q.pics[i], 'middle', 'pl-pic') : ''); });
    name += q.v.map(function (v, i) { return q.names[i] + ' ' + (!moved(q, i) ? 'ยังไม่ได้ลาก' : q.kind === 'point' ? 'อยู่ที่ ' + q.at[i].map(function (n) { return val(q, n); }).join(', ') : th(val(q, q.at[i]))); }).join(' ');
    return '<svg class="mg pl-fig" id="plg"' + (live && !R.lock ? ' tabindex="0"' : '') + ' viewBox="0 0 ' + W + ' ' + g.H + '" role="img" aria-label="' + name + '">' + s + '<g id="plb">' + body(q, R) + '</g><rect width="' + W + '" height="' + g.H + '" fill="transparent"/></svg>';
  }
  function data(q) {
    if (q.pic && q.pics[0]) return '<div class="pl-pics">' + q.names.map(function (n, i) { return '<b>' + n + '</b><span role="img" aria-label="' + q.v[i] + ' ' + q.unit + '">' + new Array(q.v[i] + 1).join(q.pics[i]) + '</span>'; }).join('') + '</div>';
    return '<div class="pl-tab" role="table" aria-label="' + q.title + '">' + q.names.map(function (n, i) { return '<div role="row"><span role="cell">' + n + '</span><b role="cell">' + th(val(q, q.v[i])) + '</b></div>'; }).join('') + '</div>';
  }
  function pt(q, p) { return '(' + val(q, p[0]) + ', ' + val(q, p[1]) + ')'; }
  function walk(q, p) { return 'เดินขวาไป ' + val(q, p[0]) + ' แล้วขึ้นไป ' + val(q, p[1]); }
  function wait(R, m) { R.msg = m; R.yes = false; R.draw(); } // ยังทำไม่ครบ ไม่นับว่าผิด
  window.Games = window.Games || {};
  window.Games.plot = window.RoundGame({
    title: 'พล็อตกราฟ', en: 'Graph Plotter', done: 'ครบ 5 ข้อแล้ว', max: 6, label: 'เลือกกราฟ',
    how: 'อ่านข้อมูล แล้วลากบนกราฟให้ตรง',
    modes: [{ id: 'bar', name: 'กราฟแท่ง', icon: '📊' }, { id: 'line', name: 'กราฟเส้น', icon: '📈' }, { id: 'point', name: 'จุดพิกัด', icon: '📍' }],
    make: make,
    bad: function (q) {
      if (q.snap % 1) return 'ค่าต่อขีดเป็นทศนิยม ใช้ steps ที่หาร 2 ลงตัวเมื่อ half เป็น true';
      if (q.kind !== 'point' && String(q.per * q.ticks).length > 4) return 'ตัวเลขบนแกนยาวเกิน 4 หลัก';
      return q.ans != null && !(q.ans > 0) ? 'คำตอบต้องมากกว่า 0' : '';
    },
    fields: function (q) { return q.step ? ['v'] : q.form === 'read' ? ['x', 'y'] : []; },
    ask: function (q) {
      if (q.step) {
        var a = q.names[q.a], b = q.names[q.b], u = 'กี่' + q.unit;
        return q.kind === 'line' ? 'จาก <b>' + b + '</b> ถึง <b>' + a + '</b> ' + (q.op === 'up' ? 'เพิ่มขึ้น' : 'ลดลง') + u : q.op === 'sum' ? '<b>' + a + '</b>กับ<b>' + b + '</b> รวมกัน' + u : '<b>' + a + '</b>มากกว่า<b>' + b + '</b> ' + u;
      }
      if (q.kind !== 'point') return q.title + '<br><b>' + (q.kind === 'bar' ? 'ลากแท่งให้ตรงกับข้อมูล' : 'ลากจุดให้ตรงกับข้อมูล') + '</b>';
      if (q.form === 'read') return '<b>จุด A อยู่ที่ตำแหน่งไหน</b>';
      if (q.form !== 'place') return 'วาง<b>จุด D</b> ให้ ABCD เป็น<b>สี่เหลี่ยม' + (q.form === 'rect' ? 'ผืนผ้า' : 'ด้านขนาน') + '</b>';
      return q.v.length === 1 ? 'ลากจุดไปที่ <span class="rg-q">' + pt(q, q.v[0]) + '</span>' : 'ลากจุดไปวางให้ถูกที่<br><span class="pl-q">' + q.v.map(function (p, i) { return '<span>' + q.names[i] + ' ' + pt(q, p) + '</span>'; }).join(' ') + '</span>';
    },
    view: function (q, R) {
      var g = '<div class="pl-pic" style="--r:' + (W / geo(q).H).toFixed(3) + '">' + graph(q, R) + '</div>', P = '<section class="rg-ans">' + R.pad() + '</section></div>';
      if (q.step) return '<div class="rg-two"><section class="de-left">' + g + '<div class="fa-line">= ' + R.box('v', 'คำตอบ') + ' <span class="pe-u">' + q.unit + '</span></div></section>' + P;
      if (q.form === 'read') return '<div class="rg-two"><section class="de-left">' + g + '<div class="fa-line">( ' + R.box('x', 'แกน x') + ' , ' + R.box('y', 'แกน y') + ' )</div></section>' + P;
      return q.kind === 'point' ? g : '<div class="pl-two">' + data(q) + g + '</div>';
    },
    tip: function (q) {
      if (q.step) return 'อ่านค่าจากกราฟที่ทำไว้';
      if (q.kind === 'point') return q.walk ? walk(q, q.v[0]) : q.form === 'read' || q.form === 'place' ? 'เลขตัวแรกคือเดินขวา เลขตัวหลังคือขึ้นบน' : 'ด้านที่อยู่ตรงข้ามกันต้องขนานและยาวเท่ากัน';
      return '1 ช่อง = ' + q.per + ' ' + q.unit + (q.k > 1 ? ' ครึ่งช่อง = ' + q.snap : '') + (q.show ? ' จุดแรกทำไว้ให้แล้ว' : '');
    },
    bind: function (app, R) {
      var q = R.q, svg = document.getElementById('plg'), g; if (!svg || R.lock || q.step || !q.v.length) return;
      g = geo(q);
      function lim(n) { return Math.max(0, Math.min(q.ticks * q.k, Math.round(n))); }
      function put(i, v) { q.at[i] = v; document.getElementById('plb').innerHTML = body(q, R); }
      function move(x, y) { put(q.on, q.kind === 'point' ? [lim((x - g.x0) / g.c), lim((g.y0 - y) / g.c)] : lim((g.y0 - y) / g.c)); }
      function up() { R.msg = ''; R.yes = false; R.draw(); }
      Rnd.drag(svg, { down: function (x, y) {
        if (q.kind !== 'point') { var i = Math.floor((x - g.x0) / g.w); if (i < q.show || i >= q.v.length || x < g.x0) return false; q.on = i; return move(x, y); }
        var best = 34, hit = -1;
        q.at.forEach(function (p, i) { var z = p ? [g.x0 + p[0] * g.c, g.y0 - p[1] * g.c] : g.tray(i), d = Math.sqrt((z[0] - x) * (z[0] - x) + (z[1] - y) * (z[1] - y)); if (d < best) { best = d; hit = i; } });
        if (hit < 0) return false; q.on = hit;
      }, move: move, up: up });
      svg.addEventListener('keydown', function (e) { // ปุ่มลูกศรเลื่อนจุด, Enter สลับไปจุดถัดไป
        var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key], c = q.at[q.on] || [0, 0], n = q.v.length - q.show;
        if (e.key === 'Enter') q.on = q.show + (q.on - q.show + 1) % n;
        else if (!d) return;
        else if (q.kind === 'point') q.at[q.on] = [lim(c[0] + d[0]), lim(c[1] + d[1])];
        else if (d[0]) q.on = Math.max(q.show, Math.min(q.v.length - 1, q.on + d[0]));
        else q.at[q.on] = lim(q.at[q.on] + d[1]);
        e.preventDefault(); up(); document.getElementById('plg').focus({ preventScroll: true });
      });
    },
    check: function (q, R) {
      var i, p, v, no = q.kind === 'bar' ? 'แท่ง' : 'จุด';
      if (q.step) {
        if (Number(R.f.v) === q.ans) return R.right('ถูกต้อง ' + th(val(q, q.v[q.a])) + (q.op === 'sum' ? ' + ' : ' − ') + th(val(q, q.v[q.b])) + ' = ' + th(q.ans) + ' ' + q.unit, 2000);
        v = [q.a, q.b].map(function (i) { return q.names[i] + ' ' + th(val(q, q.v[i])); }).join(' ');
        return R.wrong(R.tries ? v + (q.op === 'sum' ? ' เอามาบวกกัน' : ' เอามาลบกัน') : q.op === 'sum' ? 'อ่านค่าทั้งสองแท่ง แล้วบวกกัน' : 'อ่านค่าทั้งสองที่ แล้วเอาค่ามากลบค่าน้อย');
      }
      if (q.form === 'read') {
        p = q.fix[0]; v = [Number(R.f.x), Number(R.f.y)];
        if (v[0] === val(q, p[0]) && v[1] === val(q, p[1])) return R.right('ถูกต้อง ' + walk(q, p), 1800);
        return R.wrong(R.tries ? walk(q, p) : v[0] === val(q, p[1]) && v[1] === val(q, p[0]) ? 'สลับที่กัน เลขตัวแรกดูแกน x ด้านล่าง' : v[0] !== val(q, p[0]) ? 'เลขตัวแรกยังไม่ตรง ดูแกน x ด้านล่าง' : 'เลขตัวหลังยังไม่ตรง ดูแกน y ด้านซ้าย');
      }
      for (i = 0; i < q.v.length; i++) if (!moved(q, i)) return wait(R, 'ลาก' + no + ' ' + q.names[i] + ' ก่อนนะ');
      for (i = 0; i < q.v.length; i++) {
        if (String(q.at[i]) === String(q.v[i])) continue;
        if (q.kind !== 'point') return R.wrong(no + ' ' + q.names[i] + ' ' + (q.at[i] < q.v[i] ? 'ยังต่ำไป' : 'สูงไป') + ' ข้อมูลคือ ' + th(val(q, q.v[i])) + ' ' + q.unit);
        if (q.form !== 'place') return R.wrong(R.tries ? 'จุด D อยู่ที่ ' + pt(q, q.v[0]) : 'ยังไม่ใช่ ลองดูว่าจาก B ไป C เดินอย่างไร จาก A ไป D เดินแบบเดียวกัน');
        return R.wrong('จุด ' + q.names[i] + ' ' + (q.at[i][0] === q.v[i][1] && q.at[i][1] === q.v[i][0] ? 'สลับที่กัน ' : 'ยังไม่ตรง ') + walk(q, q.v[i]));
      }
      if (q.ans != null) { q.step = 1; return R.step('กราฟถูกต้องแล้ว'); }
      R.right(q.form === 'rect' || q.form === 'para' ? 'ถูกต้อง จุด D อยู่ที่ ' + pt(q, q.v[0]) : 'ถูกต้อง กราฟตรงกับโจทย์แล้ว', 1700);
    }
  });
})();
