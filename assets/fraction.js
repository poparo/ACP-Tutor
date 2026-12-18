/* แบ่งเศษส่วน: พิซซ่ากลมเหมือนหน้าปัดนาฬิกา แตะเพื่อระบายสี กด +/− เพื่อตัดเป็นกี่ชิ้น มีภารกิจ 4 ระดับ และดูวิธีแบ่งทีละขั้น */
(function () {
  'use strict';
  window.Games = window.Games || {};
  var C = 180, R = 150, MAXD = 12;
  var RATE = 0.8;
  var ORD = ['', 'whole', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function en(n, d) { // อ่านแบบอังกฤษ เช่น three eighths
    if (d === 1) return NUM[n] + (n === 1 ? ' whole' : ' wholes');
    if (d === 2) return NUM[n] + (n === 1 ? ' half' : ' halves');
    return NUM[n] + ' ' + ORD[d] + (n === 1 ? '' : 's');
  }
  function th(n, d) { return n + ' ส่วน ' + d; }
  function fr(n, d, cls) { return '<span class="frac' + (cls ? ' ' + cls : '') + '"><span class="fn">' + n + '</span><span class="fd">' + d + '</span></span>'; }

  /* ---------- วาดพาย ---------- */
  function pt(a, r) { return [C + r * Math.cos(a), C + r * Math.sin(a)]; }
  function ang(i, d) { return -Math.PI / 2 + 2 * Math.PI * i / d; }
  function slicePath(i, d, r) {
    if (d === 1) return 'M' + C + ' ' + (C - r) + 'A' + r + ' ' + r + ' 0 1 1 ' + (C - 0.01) + ' ' + (C - r) + 'Z';
    var a = pt(ang(i, d), r), b = pt(ang(i + 1, d), r);
    return 'M' + C + ' ' + C + 'L' + a[0].toFixed(2) + ' ' + a[1].toFixed(2) + 'A' + r + ' ' + r + ' 0 ' + (d === 2 ? 0 : 0) + ' 1 ' + b[0].toFixed(2) + ' ' + b[1].toFixed(2) + 'Z';
  }
  // st: {d, on:[bool], eat:[bool], b:[bool] (สีที่สองสำหรับโจทย์บวก), nums, anim, lock, r}
  function pieSvg(st, label, small) {
    var d = st.d, r = st.r || R, s = '';
    s += '<svg class="fpie' + (small ? ' mini' : '') + '" viewBox="0 0 360 360" role="img" aria-label="' + (label || 'พาย') + '">';
    s += '<circle cx="' + C + '" cy="' + C + '" r="' + (r + 8) + '" fill="#E8C07A" stroke="#B07D2B" stroke-width="3"/>';
    for (var i = 0; i < d; i++) {
      var cls = 'sl' + (st.on && st.on[i] ? ' on' : '') + (st.b && st.b[i] ? ' on2' : '') + (st.eat && st.eat[i] ? ' eat' : '') + (st.anim && st.on && st.on[i] ? ' pop' : '');
      var dl = st.anim && st.on && st.on[i] ? ' style="animation-delay:' + (st.order ? st.order.indexOf(i) : i) * 0.45 + 's"' : '';
      s += '<path class="' + cls + '" data-i="' + i + '" d="' + slicePath(i, d, r) + '"' + dl + '/>';
    }
    if (d > 1) for (i = 0; i < d; i++) {
      var e = pt(ang(i, d), r);
      s += '<line class="cut' + (st.cutAnim ? ' draw' : '') + '" x1="' + C + '" y1="' + C + '" x2="' + e[0].toFixed(2) + '" y2="' + e[1].toFixed(2) + '"' + (st.cutAnim ? ' style="animation-delay:' + i * 0.18 + 's"' : '') + '/>';
    }
    if (st.nums && d > 1) for (i = 0; i < d; i++) {
      var m = pt((ang(i, d) + ang(i + 1, d)) / 2, r * (d > 8 ? 0.72 : 0.62));
      s += '<text class="snum' + (st.cutAnim ? ' fade' : '') + '" x="' + m[0].toFixed(1) + '" y="' + (m[1] + 9).toFixed(1) + '" text-anchor="middle"' + (st.cutAnim ? ' style="animation-delay:' + (0.3 + i * 0.25) + 's"' : '') + '>' + (i + 1) + '</text>';
    }
    s += '<circle cx="' + C + '" cy="' + C + '" r="5" fill="#495057"/>';
    s += '</svg>';
    return s;
  }
  function count(a) { var n = 0; (a || []).forEach(function (x) { if (x) n++; }); return n; }
  function fill(d, n) { var a = []; for (var i = 0; i < d; i++) a.push(i < n); return a; }

  /* ---------- เสียง ---------- */
  var ac = null;
  function audio() {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    if (!ac) ac = new A();
    if (ac.state === 'suspended' && ac.resume) ac.resume();
    return ac;
  }
  function ding(f0, len) {
    var a = audio(); if (!a) return;
    var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = 'sine'; o.frequency.value = f0;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (len || 0.5));
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + (len || 0.5) + 0.05);
  }

  window.Games.fraction = function (app, h) {
    var d = 4, on = fill(4, 0), mission = null, demo = null;
    var muted = false; try { muted = localStorage.getItem('fracMute') === '1'; } catch (e) {}
    var level = 1, stars = 0, streak = 0;
    try { level = Number(localStorage.getItem('fracLevel')) || 1; } catch (e) {}
    if (level < 1 || level > 4) level = 1;
    var LEVELS = ['ระบายตามโจทย์', 'ตัดเองแล้วระบาย', 'ดูภาพตอบ', 'อันไหนมากกว่า'];

    h.render('<h1>🍕 แบ่งเศษส่วน</h1>' +
      '<p class="sub">กด <b>➕ ➖</b> เพื่อตัดพิซซ่าเป็นชิ้น<b>เท่าๆ กัน</b> แล้ว<b>แตะชิ้น</b>เพื่อระบายสี เศษส่วนจะขึ้นให้ดูเอง</p>' +
      '<div class="clockwrap fracwrap"><div class="clockcol"><div class="clockface" id="fFace"></div>' +
      '<div class="clockopts">' +
        '<div class="clockbtns">' +
        '<button class="btn alt" id="fMinus">➖ ชิ้นน้อยลง</button><button class="btn alt" id="fPlus">➕ ชิ้นมากขึ้น</button></div>' +
        '<div class="clockbtns"><button class="btn alt" id="fClear">🧽 ล้างสี</button><button class="btn alt" id="fAll">🎨 ระบายหมด</button></div>' +
        '<label class="chk"><input type="checkbox" id="fNums"> แสดงเลขบนชิ้น (นับชิ้น)</label>' +
        '<label class="chk"><input type="checkbox" id="fSound"' + (muted ? '' : ' checked') + '> 🔔 เปิดเสียง</label>' +
      '</div></div>' +
      '<div class="clockinfo">' +
      '<div class="digital fracdig" id="fDig" aria-live="polite"></div>' +
      '<div class="missionarea">' +
        '<div class="clockbtns"><button class="btn" id="fDemo">▶ ดูวิธีแบ่งทีละขั้น</button></div>' +
        '<div class="mission stepbox" id="sBox" hidden></div>' +
        '<div class="lvls" role="group" aria-label="ระดับภารกิจ">' + LEVELS.map(function (n, i) {
          return '<button class="lvl' + (level === i + 1 ? ' on' : '') + '" data-lvl="' + (i + 1) + '">ระดับ ' + (i + 1) + '<small>' + n + '</small></button>';
        }).join('') + '</div>' +
        '<div class="clockbtns"><button class="btn" id="fMission">🎯 ภารกิจแบ่งเศษส่วน</button></div>' +
        '<div class="mstat" id="mStat" hidden></div>' +
        '<div class="mission" id="mBox" hidden></div>' +
      '</div>' +
      '<div class="readas"><div class="spokenrow"><span class="big" id="rTh"></span><button class="btn sm" id="fSay" title="อ่านออกเสียง">🔊 อ่าน</button></div>' +
      '<div id="rEn"></div><div class="hint" id="rHint"></div></div>' +
      '</div></div>' +
      '<details class="knowbox"><summary>💡 จำง่ายๆ <b>ตัวบน</b> กับ <b>ตัวล่าง</b></summary>' +
        '<div class="knowbody"><ul>' +
        '<li>⬇️ <b>ตัวล่าง (ตัวส่วน / denominator)</b> = ตัดเป็นกี่ชิ้น<b>เท่าๆ กัน</b></li>' +
        '<li>⬆️ <b>ตัวบน (ตัวเศษ / numerator)</b> = ระบายสี หรือหยิบไปกี่ชิ้น</li>' +
        '<li>🍕 ตัวบนเท่ากับตัวล่าง เช่น 8/8 = <b>เต็ม 1 ถาด</b></li>' +
        '<li>✂️ ตัดชิ้นยิ่งมาก ชิ้นยิ่งเล็ก 1/8 จึงเล็กกว่า 1/2</li>' +
        '</ul></div></details>');

    var root = app.querySelector('.fracwrap');

    function locked() { return !!(demo || (mission && !mission.done && (mission.read || mission.cmp))); }
    function hideAns(on2) { root.classList.toggle('hideans', !!on2); }
    function draw(extra) {
      var st = { d: d, on: on };
      if (mission && !mission.done && mission.eat) st = { d: d, on: mission.eatArr.map(function (x) { return !x; }), eat: mission.eatArr };
      if (mission && !mission.done && mission.add) st = { d: d, on: mission.aArr, b: mission.bArr };
      if (mission && mission.cmp && !mission.done) st = { d: mission.a[1], on: fill(mission.a[1], mission.a[0]) };
      if (extra) for (var k in extra) st[k] = extra[k];
      st.nums = st.nums || app.querySelector('#fNums').checked;
      app.querySelector('#fFace').innerHTML = pieSvg(st, 'พายแบ่งเป็น ' + st.d + ' ชิ้น');
      var n = count(on);
      app.querySelector('#fDig').innerHTML = fr(n, d, 'fbig');
      app.querySelector('#rTh').textContent = 'ระบาย ' + n + ' ชิ้น จาก ' + d + ' ชิ้น = ' + n + '/' + d;
      app.querySelector('#rEn').innerHTML = '🇬🇧 ' + n + '/' + d + ' = <b>' + en(n, d) + '</b>' + (n === d ? ' = 1 whole' : '');
      app.querySelector('#rHint').textContent = n === 0 ? 'ยังไม่ได้ระบาย แตะชิ้นพิซซ่าเพื่อระบายสี' :
        n === d ? 'ระบายครบทุกชิ้น = เต็ม 1 ถาด' : 'เหลือชิ้นที่ไม่ได้ระบาย ' + (d - n) + ' ชิ้น = ' + (d - n) + '/' + d;
    }
    function setD(nd) {
      nd = Math.max(1, Math.min(MAXD, nd));
      if (nd === d) return;
      var keep = Math.min(count(on), nd);
      d = nd; on = fill(d, keep);
      if (!muted) ding(520 + d * 30, 0.25);
      draw(); check();
    }
    function stat() {
      var el = app.querySelector('#mStat'); el.hidden = false;
      el.innerHTML = '⭐ ได้ดาว <b>' + stars + '</b> ดวง &nbsp; 🔥 ถูกติดกัน <b>' + streak + '</b> ข้อ';
    }
    function pickD() { var ds = [2, 3, 4, 5, 6, 8, 10, 12]; return ds[rnd(ds.length)]; }

    function newMission() {
      stopDemo();
      if (mission && !mission.done) streak = 0;
      var box = app.querySelector('#mBox'), html, td, tn;
      box.hidden = false; box.className = 'mission';
      td = pickD(); tn = 1 + rnd(td - 1);
      if (level === 1) {
        mission = { d: td, n: tn, done: false };
        d = td; on = fill(d, 0);
        html = '🎯 ระบายสีให้ได้ ' + fr(tn, td) + ' <button class="btn sm" id="mSay">🔊 ฟัง</button>' +
          '<div class="hint">พิซซ่าตัดเป็น ' + td + ' ชิ้นแล้ว แตะระบาย ' + tn + ' ชิ้น</div>';
      } else if (level === 2) {
        mission = { d: td, n: tn, done: false };
        d = 1; on = fill(1, 0);
        html = '🎯 ตัดเองแล้วระบายให้ได้ ' + fr(tn, td) + ' <button class="btn sm" id="mSay">🔊 ฟัง</button>' +
          '<div class="hint">ดูตัวล่างก่อน กด ➕ ตัดให้ได้ ' + td + ' ชิ้น แล้วดูตัวบน ระบาย ' + tn + ' ชิ้น</div>';
      } else if (level === 3) {
        var kind = rnd(3), ans, q, opts;
        d = td;
        if (kind === 0) { // ระบายไว้กี่ส่วน
          on = shuffle(fill(td, tn).slice());
          ans = [tn, td];
          q = '🎯 ส่วนที่<b>ระบายสี</b>คือเศษส่วนเท่าไร';
          mission = { done: false, read: true };
        } else if (kind === 1) { // กินไปแล้ว เหลือเท่าไร
          var eatArr = fill(td, tn);
          on = eatArr.map(function (x) { return !x; });
          ans = [td - tn, td];
          q = '🎯 กินไป <b>' + tn + ' ชิ้น</b> (ชิ้นที่หายไป) พิซซ่า<b>เหลือ</b>เท่าไร';
          mission = { done: false, read: true, eat: true, eatArr: eatArr };
        } else { // บวกตัวส่วนเท่ากัน
          var a = 1 + rnd(Math.max(1, td - 2)), b = 1 + rnd(Math.max(1, td - a - 1));
          if (a + b > td) b = td - a;
          var aArr = fill(td, a), bArr = []; for (var i = 0; i < td; i++) bArr.push(i >= a && i < a + b);
          on = aArr.map(function (x, j) { return x || bArr[j]; });
          ans = [a + b, td];
          q = '🎯 ' + fr(a, td) + ' <span class="sw1">ส้ม</span> + ' + fr(b, td) + ' <span class="sw2">ฟ้า</span> = เท่าไร';
          mission = { done: false, read: true, add: true, aArr: aArr, bArr: bArr, a: a, b: b };
        }
        mission.ans = ans;
        var cand = [[ans[1], ans[0] || 1], [ans[1] - ans[0], ans[1]], [ans[0], ans[1] * 2], [ans[0] + 1, ans[1]], [Math.max(1, ans[0] - 1), ans[1]]];
        opts = [ans];
        cand.forEach(function (c) {
          if (opts.length >= 4 || c[0] < 0 || c[1] < 1) return;
          if (opts.some(function (o) { return o[0] === c[0] && o[1] === c[1]; })) return;
          opts.push(c);
        });
        shuffle(opts);
        html = q + '<div class="mchoices">' + opts.map(function (o) { return '<button class="btn alt mchoice fchoice" data-n="' + o[0] + '" data-d="' + o[1] + '">' + o[0] + '/' + o[1] + '</button>'; }).join('') + '</div>';
      } else {
        var p, qx;
        if (rnd(2)) { // ตัวล่างเท่ากัน
          var dd = pickD(); if (dd < 3) dd = 4;
          var x = 1 + rnd(dd - 1), y = 1 + rnd(dd - 1);
          if (rnd(5) === 0) y = x;
          p = [[x, dd], [y, dd]];
          qx = 'ตัวล่างเท่ากัน ดูที่ตัวบน';
        } else { // ตัวบนเป็น 1
          var us = shuffle([2, 3, 4, 5, 6, 8, 10, 12]).slice(0, 2);
          p = [[1, us[0]], [1, us[1]]];
          qx = 'ตัวบนเป็น 1 ทั้งคู่ ตัดชิ้นยิ่งมาก ชิ้นยิ่งเล็ก';
        }
        var va = p[0][0] / p[0][1], vb = p[1][0] / p[1][1];
        mission = { done: false, cmp: true, a: p[0], b: p[1], ans: va > vb ? '>' : va < vb ? '<' : '=', hint: qx };
        d = p[0][1]; on = fill(d, p[0][0]);
        html = '🎯 เลือกเครื่องหมายให้ถูก' +
          '<div class="cmprow"><div>' + pieSvg({ d: p[0][1], on: fill(p[0][1], p[0][0]), r: 140 }, p[0][0] + '/' + p[0][1], true) + fr(p[0][0], p[0][1]) + '</div>' +
          '<div class="cmpq">?</div>' +
          '<div>' + pieSvg({ d: p[1][1], on: fill(p[1][1], p[1][0]), b: fill(p[1][1], 0), r: 140 }, p[1][0] + '/' + p[1][1], true).replace(/class="sl on"/g, 'class="sl on2"') + fr(p[1][0], p[1][1]) + '</div></div>' +
          '<div class="mchoices three">' + ['>', '<', '='].map(function (s) { return '<button class="btn alt mchoice fcmp" data-s="' + s + '">' + s + '</button>'; }).join('') + '</div>';
      }
      box.innerHTML = html;
      hideAns(level >= 3);
      stat(); draw();
    }
    function win(msg) {
      mission.done = true; stars++; streak++;
      hideAns(false);
      var box = app.querySelector('#mBox');
      box.className = 'mission ok';
      box.innerHTML = '✅ ถูกต้อง เก่งมาก! ' + msg +
        (streak && streak % 5 === 0 ? '<div class="trophy">🏆 สุดยอด! ถูกติดกัน ' + streak + ' ข้อแล้ว</div>' : '') +
        '<div class="clockbtns"><button class="btn green" id="mNext">🎯 ภารกิจต่อไป</button></div>';
      stat(); draw();
      if (!muted) { ding(880, 0.6); setTimeout(function () { ding(1175, 0.8); }, 180); }
    }
    function check() {
      if (!mission || mission.done || mission.read || mission.cmp) return;
      if (d === mission.d && count(on) === mission.n) win(fr(mission.n, mission.d) + ' = ระบาย ' + mission.n + ' ชิ้น จาก ' + mission.d + ' ชิ้น (' + en(mission.n, mission.d) + ')');
      else if (level === 2 && d === mission.d && count(on) === 0) {
        var hint = app.querySelector('#mBox .hint');
        if (hint) hint.textContent = '✂️ ตัดได้ ' + d + ' ชิ้นแล้ว ต่อไปแตะระบาย ' + mission.n + ' ชิ้น';
      }
    }
    function wrong(b, txt) {
      b.classList.add('wrong'); b.disabled = true; streak = 0; stat();
      if (!muted) ding(220, 0.3);
      var box = app.querySelector('#mBox'), hint = box.querySelector('.hint');
      if (!hint) box.insertAdjacentHTML('beforeend', '<div class="hint">' + txt + '</div>');
    }
    function pickChoice(b) {
      if (!mission || mission.done || !mission.read) return;
      var n = Number(b.getAttribute('data-n')), dd = Number(b.getAttribute('data-d'));
      if (n === mission.ans[0] && dd === mission.ans[1]) {
        on = mission.eat ? mission.eatArr.map(function (x) { return !x; }) : on;
        var m = mission.add ? mission.a + '/' + d + ' + ' + mission.b + '/' + d + ' = ' + mission.ans[0] + '/' + d + ' (บวกแค่ตัวบน ตัวล่างเท่าเดิม)' :
          mission.eat ? d + ' − ' + (d - mission.ans[0]) + ' = เหลือ ' + mission.ans[0] + ' ชิ้น → ' + mission.ans[0] + '/' + d : 'ระบาย ' + mission.ans[0] + ' ชิ้น จาก ' + d + ' ชิ้น = ' + mission.ans[0] + '/' + d;
        win(m);
      } else wrong(b, mission.add ? 'ตัวล่างเหมือนเดิม บวกแค่ตัวบน' : 'ตัวล่าง = นับชิ้นทั้งหมด ตัวบน = นับชิ้นที่' + (mission.eat ? 'ยังเหลือ' : 'ระบายสี'));
    }
    function pickCmp(b) {
      if (!mission || mission.done || !mission.cmp) return;
      var s = b.getAttribute('data-s'), a = mission.a, c = mission.b;
      if (s === mission.ans) {
        var q = app.querySelector('#mBox .cmpq'); if (q) q.textContent = s;
        win(a[0] + '/' + a[1] + ' ' + s + ' ' + c[0] + '/' + c[1] + '<div class="hint">' + mission.hint + '</div>');
      } else wrong(b, mission.hint);
    }
    function setLevel(n) {
      level = n; try { localStorage.setItem('fracLevel', String(n)); } catch (x) {}
      [].forEach.call(app.querySelectorAll('.lvl'), function (b) { b.classList.toggle('on', Number(b.getAttribute('data-lvl')) === n); });
      mission = null; hideAns(false);
      var box = app.querySelector('#mBox'); box.hidden = true; box.innerHTML = '';
      draw();
    }

    /* ---------- ดูวิธีแบ่งทีละขั้น ---------- */
    function demoSteps(n, dd) {
      return [
        { t: '1️⃣ นี่คือพิซซ่า <b>1 ถาดเต็ม</b> ยังไม่ได้ตัด', say: 'นี่คือพิซซ่า หนึ่งถาดเต็ม ยังไม่ได้ตัด', st: { d: 1, on: [false] } },
        { t: '2️⃣ ตัดเป็น <b>' + dd + ' ชิ้นเท่าๆ กัน</b> ทุกชิ้นต้องใหญ่เท่ากัน', say: 'ตัดเป็น ' + dd + ' ชิ้น เท่าๆ กัน ทุกชิ้นต้องใหญ่เท่ากัน', st: { d: dd, on: fill(dd, 0), cutAnim: true } },
        { t: '3️⃣ นับชิ้นทั้งหมด ได้ <b>' + dd + ' ชิ้น</b> → เขียนไว้<b>ตัวล่าง</b> (ตัวส่วน)' + fr('?', dd), say: 'นับชิ้นทั้งหมด ได้ ' + dd + ' ชิ้น เขียนไว้ตัวล่าง เรียกว่า ตัวส่วน', st: { d: dd, on: fill(dd, 0), nums: true, cutAnim: true } },
        { t: '4️⃣ ระบายสีทีละชิ้น <b>' + n + ' ชิ้น</b> → เขียนไว้<b>ตัวบน</b> (ตัวเศษ)' + fr(n, dd), say: 'ระบายสีทีละชิ้น ' + n + ' ชิ้น เขียนไว้ตัวบน เรียกว่า ตัวเศษ', st: { d: dd, on: fill(dd, n), nums: true, anim: true } },
        { t: '5️⃣ ได้เศษส่วน ' + fr(n, dd, 'fbig2') + ' อ่านว่า <b>' + th(n, dd) + '</b><br>🇬🇧 <b>' + en(n, dd) + '</b><div class="hint">ส่วนที่ไม่ได้ระบาย ' + (dd - n) + ' ชิ้น = ' + (dd - n) + '/' + dd + '</div>', say: 'ได้เศษส่วน ' + th(n, dd) + ' ภาษาอังกฤษอ่านว่า', en: en(n, dd), st: { d: dd, on: fill(dd, n), nums: true } }
      ];
    }
    function showDemo() {
      var s = demo.steps[demo.i], box = app.querySelector('#sBox');
      box.hidden = false; box.className = 'mission stepbox';
      box.innerHTML = '<div class="steptxt">' + s.t + '</div>' +
        '<div class="clockbtns">' +
        '<button class="btn alt sm" id="sBack"' + (demo.i ? '' : ' disabled') + '>◀ ย้อน</button>' +
        '<button class="btn alt sm" id="sSay">🔊 ฟัง</button>' +
        (demo.i < demo.steps.length - 1 ? '<button class="btn green sm" id="sNext">ถัดไป ▶</button>' : '<button class="btn green sm" id="sAgain">🔁 ดูอีกครั้ง</button>') +
        '<button class="btn alt sm" id="sClose">✖ ปิด</button></div>';
      d = s.st.d; on = s.st.on.slice();
      draw(s.st);
      if (!muted && demo.i) ding(660, 0.25);
      sayStep();
    }
    function sayStep() {
      var s = demo.steps[demo.i];
      h.speak(s.en ? [s.say, s.en] : [s.say], 'th-TH', RATE);
    }
    function startDemo() {
      var n = 3, dd = 8;
      if (mission && !mission.done && mission.d) { n = mission.n; dd = mission.d; }
      else if (count(on) > 0 && d > 1 && count(on) < d) { n = count(on); dd = d; }
      mission = null; hideAns(false);
      var box = app.querySelector('#mBox'); box.hidden = true; box.innerHTML = '';
      demo = { i: 0, steps: demoSteps(n, dd) };
      showDemo();
    }
    function stopDemo() {
      if (!demo) return;
      demo = null;
      var box = app.querySelector('#sBox'); box.hidden = true; box.innerHTML = '';
      draw();
    }
    root.state = function () { return { d: d, n: count(on), mission: mission, demo: demo, level: level, stars: stars }; };

    root.addEventListener('click', function (e) {
      var sl = e.target.closest && e.target.closest('path[data-i]');
      if (sl && sl.closest('#fFace')) {
        if (locked()) return;
        var i = Number(sl.getAttribute('data-i'));
        if (i < d) { on[i] = !on[i]; audio(); if (!muted) ding(on[i] ? 740 : 440, 0.18); draw(); check(); }
        return;
      }
      var t = e.target.closest('button'); if (!t) return;
      if (t.id === 'fMinus') { if (!locked()) setD(d - 1); }
      else if (t.id === 'fPlus') { if (!locked()) setD(d + 1); }
      else if (t.id === 'fClear') { if (!locked()) { on = fill(d, 0); draw(); } }
      else if (t.id === 'fAll') { if (!locked()) { on = fill(d, d); draw(); check(); } }
      else if (t.hasAttribute('data-lvl')) setLevel(Number(t.getAttribute('data-lvl')));
      else if (t.classList.contains('fchoice')) pickChoice(t);
      else if (t.classList.contains('fcmp')) pickCmp(t);
      else if (t.id === 'mSay' && mission) h.speak(['ระบายสีให้ได้', th(mission.n, mission.d)], 'th-TH', RATE);
      else if (t.id === 'fSay') { var n = count(on); h.speak(['ระบาย ' + n + ' ชิ้น จาก ' + d + ' ชิ้น', 'เท่ากับ ' + th(n, d)], 'th-TH', RATE); }
      else if (t.id === 'fMission' || t.id === 'mNext') newMission();
      else if (t.id === 'fDemo') startDemo();
      else if (t.id === 'sNext' && demo) { demo.i++; showDemo(); }
      else if (t.id === 'sBack' && demo) { demo.i--; showDemo(); }
      else if (t.id === 'sAgain' && demo) { demo.i = 0; showDemo(); }
      else if (t.id === 'sSay' && demo) sayStep();
      else if (t.id === 'sClose') stopDemo();
    });
    app.querySelector('#fNums').addEventListener('change', function () { draw(demo ? demo.steps[demo.i].st : null); });
    app.querySelector('#fSound').addEventListener('change', function (e) {
      muted = !e.target.checked;
      try { localStorage.setItem('fracMute', muted ? '1' : '0'); } catch (x) {}
      if (!muted) ding(660, 0.3);
    });
    draw();
  };
  window.Games.fraction.label = 'แบ่งเศษส่วน';
  window.Games.fraction.en = en; window.Games.fraction.pie = pieSvg; // ให้ทดสอบได้
})();
