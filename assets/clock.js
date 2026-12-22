/* นาฬิกาหมุนเล่น: ลากเข็มสั้นเข็มยาวได้ เวลาดิจิทัลขยับตาม เข็มยาวถึงเลข 12 มีเสียงระฆัง
   window.Clock = หน้าปัด การลากเข็ม และคำอ่านเวลา ที่เกมนักสืบเวลา (detect.js) ใช้ด้วย */
(function () {
  'use strict';
  window.Games = window.Games || {};
  var C = 180, R = 140;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function mod(a, n) { return ((a % n) + n) % n; }

  /* ---------- คำอ่านเวลา ---------- */
  function spoken(T) { // แบบพูดทั่วไป
    var h = Math.floor(T / 60), m = T % 60, base;
    if (h === 0) base = 'เที่ยงคืน';
    else if (h <= 5) base = 'ตี ' + h;
    else if (h <= 11) base = h + ' โมงเช้า';
    else if (h === 12) base = 'เที่ยง';
    else if (h === 13) base = 'บ่ายโมง';
    else if (h <= 15) base = 'บ่าย ' + (h - 12) + ' โมง';
    else if (h <= 18) base = (h - 12) + ' โมงเย็น';
    else base = (h - 18) + ' ทุ่ม';
    if (m === 0) return base;
    base = base.replace(' โมงเช้า', ' โมง').replace(' โมงเย็น', ' โมง');
    if (m === 30) return base + 'ครึ่ง';
    return base + ' ' + m + ' นาที';
  }
  function formal(T) { return Math.floor(T / 60) + ' นาฬิกา' + (T % 60 ? ' ' + (T % 60) + ' นาที' : ' ตรง'); }
  function ampm(T, sec) { // แบบฝรั่ง 12 ชั่วโมง
    var h = Math.floor(T / 60), m = T % 60, h12 = h % 12 || 12;
    return h12 + ':' + pad(m) + (sec != null ? ':' + pad(sec) : '') + ' ' + (h < 12 ? 'AM' : 'PM');
  }
  // อ่านออกเสียงเป็นช่วงสั้นๆ แต่ละช่วงเป็นประโยคแยก จะได้มีจังหวะหยุดระหว่างชั่วโมงกับนาที
  var RATE = 0.75; // หน้านาฬิกาอ่านช้ากว่าหน้าอื่น
  function sayParts(T) { return spoken(T).split(/ (?=\d+ นาที$)/); }
  function formalParts(T) { return [Math.floor(T / 60) + ' นาฬิกา', T % 60 ? (T % 60) + ' นาที' : 'ตรง']; }
  function dotted(T) { return pad(Math.floor(T / 60)) + '.' + pad(T % 60) + ' น.'; }
  function period(T) {
    var h = Math.floor(T / 60);
    if (h >= 5 && h <= 11) return { icon: '🌅', name: 'ตอนเช้า' };
    if (h === 12) return { icon: '☀️', name: 'ตอนเที่ยง' };
    if (h >= 13 && h <= 15) return { icon: '☀️', name: 'ตอนบ่าย' };
    if (h >= 16 && h <= 18) return { icon: '🌇', name: 'ตอนเย็น' };
    return { icon: '🌙', name: 'ตอนกลางคืน' };
  }

  /* ---------- เสียงระฆัง (สร้างเสียงเอง ไม่ต้องโหลดไฟล์) ---------- */
  var ac = null, lastRing = 0;
  function audio() {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    if (!ac) ac = new A();
    if (ac.state === 'suspended' && ac.resume) ac.resume();
    return ac;
  }
  function bell(f0) {
    var a = audio(); if (!a) return;
    var t = a.currentTime;
    [[1, 0.5, 2.4], [2, 0.25, 1.6], [2.76, 0.18, 1.2], [5.4, 0.08, 0.7]].forEach(function (p) {
      var o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.value = f0 * p[0];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(p[1], t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + p[2]);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + p[2] + 0.05);
    });
  }

  /* ---------- หน้าปัด ---------- */
  function faceSvg(showMin, showSec) {
    var s = '<svg class="clk" viewBox="0 0 360 360" role="img" aria-label="หน้าปัดนาฬิกา ลากเข็มเพื่อหมุน">' +
      '<circle cx="180" cy="180" r="' + (R + 6) + '" fill="#FFF8E6" stroke="#495057" stroke-width="8"/>';
    for (var i = 0; i < 60; i++) {
      var a = i * Math.PI / 30, big = i % 5 === 0, r1 = big ? R - 14 : R - 7;
      s += '<line x1="' + (C + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (C - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (C + R * Math.sin(a)).toFixed(1) + '" y2="' + (C - R * Math.cos(a)).toFixed(1) +
        '" stroke="#495057" stroke-width="' + (big ? 3 : 1.2) + '"/>';
    }
    for (var n = 1; n <= 12; n++) {
      var b = n * Math.PI / 6;
      s += '<text x="' + (C + 104 * Math.sin(b)).toFixed(1) + '" y="' + (C - 104 * Math.cos(b) + 9).toFixed(1) + '" font-size="27" font-weight="700" text-anchor="middle" fill="#212529">' + n + '</text>';
      if (showMin) s += '<text class="minlab" x="' + (C + 77 * Math.sin(b)).toFixed(1) + '" y="' + (C - 77 * Math.cos(b) + 5).toFixed(1) + '" font-size="13" text-anchor="middle" fill="#1971C2">' + (n === 12 ? '00' : n * 5) + '</text>';
    }
    s += '<g class="hand hh"><line x1="180" y1="180" x2="180" y2="112" stroke="#E03131" stroke-width="11" stroke-linecap="round"/><circle cx="180" cy="112" r="16" fill="transparent"/></g>' +
      '<g class="hand mh"><line x1="180" y1="180" x2="180" y2="62" stroke="#1971C2" stroke-width="7" stroke-linecap="round"/><circle cx="180" cy="66" r="18" fill="#1971C2" fill-opacity="0.18"/></g>' +
      '<g class="sh" style="pointer-events:none' + (showSec ? '' : ';display:none') + '"><line x1="180" y1="205" x2="180" y2="50" stroke="#F08C00" stroke-width="2.5" stroke-linecap="round"/><circle cx="180" cy="180" r="5" fill="#F08C00"/></g>' +
      '<circle cx="180" cy="180" r="9" fill="#212529"/></svg>';
    return s;
  }

  // หมุนเข็มสั้นกับเข็มยาวให้ตรงเวลา T (นาที)
  function turn(svg, T) {
    svg.querySelector('.hh').setAttribute('transform', 'rotate(' + (mod(T, 720) / 2).toFixed(2) + ' 180 180)');
    svg.querySelector('.mh').setAttribute('transform', 'rotate(' + (mod(T, 60) * 6) + ' 180 180)');
  }
  /* ลากเข็มบนหน้าปัด o = { get() เวลาตอนนี้, set(เวลาใหม่), step() ทีละกี่นาที, off() ห้ามลาก, down() ตอนแตะ, on(กำลังลาก) } */
  function drag(svg, o) {
    var hand = null;
    function at(e) {
      var r = svg.getBoundingClientRect(), k = 360 / (r.width || 360);
      var x = (e.clientX - r.left) * k - C, y = (e.clientY - r.top) * k - C;
      return { deg: mod(Math.atan2(x, -y) * 180 / Math.PI, 360), dist: Math.sqrt(x * x + y * y) };
    }
    function pick(e, p) {
      if (e.target.closest && e.target.closest('.mh')) return 'min';
      if (e.target.closest && e.target.closest('.hh')) return 'hour';
      var diff = Math.abs(mod(p.deg - mod(o.get(), 720) / 2 + 180, 360) - 180);
      return p.dist < 90 && diff < 35 ? 'hour' : 'min';
    }
    function move(p) {
      var T = o.get(), step = o.step(), d;
      if (hand === 'min') {
        d = Math.round(p.deg / 6 / step) * step % 60 - T % 60;
        if (d > 30) d -= 60; if (d < -30) d += 60;
      } else {
        d = Math.round(p.deg * 2 / step) * step % 720 - T % 720;
        if (d > 360) d -= 720; if (d < -360) d += 720;
      }
      if (d) o.set(T + d);
    }
    svg.addEventListener('pointerdown', function (e) {
      if (o.down) o.down();
      if (o.off && o.off()) return;
      var p = at(e); if (p.dist > R + 20) return;
      hand = pick(e, p); if (o.on) o.on(true);
      svg.classList.add('dragging');
      if (svg.setPointerCapture && e.pointerId !== undefined) try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      move(p); e.preventDefault();
    });
    svg.addEventListener('pointermove', function (e) { if (hand) { move(at(e)); e.preventDefault(); } });
    function end() { hand = null; if (o.on) o.on(false); svg.classList.remove('dragging'); }
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  }
  function dur(d) { // 95 → 1 ชั่วโมง 35 นาที
    var hh = Math.floor(d / 60), m = d % 60;
    return (hh ? hh + ' ชั่วโมง' : '') + (hh && m ? ' ' : '') + (m ? m + ' นาที' : '');
  }
  window.Clock = { svg: faceSvg, turn: turn, drag: drag, spoken: spoken, dotted: dotted, dur: dur, bell: bell, period: period }; // เกมนักสืบเวลาใช้ด้วย

  window.Games.clock = function (app, h) {
    var T = 7 * 60, step = 1, mission = null;
    var muted = false; try { muted = localStorage.getItem('clockMute') === '1'; } catch (e) {}
    var showMin = true, showSec = false, S = 0, secTimer = null;
    var level = 1, stars = 0, streak = 0;
    try { level = Number(localStorage.getItem('clockLevel')) || 1; } catch (e) {}
    if (level < 1 || level > 4) level = 1;
    var LEVELS = ['ตั้งตามตัวเลข', 'ฟังแล้วหมุน', 'บวกเวลา', 'อ่านหน้าปัด'];

    h.render('<h1>🕐 นาฬิกาหมุนเล่น</h1>' +
      '<p class="sub">ลาก<b style="color:#1971C2">เข็มยาว (นาที)</b> หรือ<b style="color:#E03131">เข็มสั้น (ชั่วโมง)</b> ให้หมุน เวลาดิจิทัลจะขยับตาม พอเข็มยาวถึงเลข 12 ระฆังจะดัง 🔔</p>' +
      '<div class="clockwrap"><div class="clockcol"><div class="clockface" id="face">' + faceSvg(showMin, showSec) + '</div>' +
      '<div class="clockopts">' +
        '<label class="chk"><input type="checkbox" id="cStep"> เข็มยาวขยับทีละ 5 นาที</label>' +
        '<label class="chk"><input type="checkbox" id="cSec"> <span style="color:#F08C00">●</span> แสดงเข็มวินาที (นาฬิกาเดินเอง)</label>' +
        '<label class="chk"><input type="checkbox" id="cMin" checked> แสดงตัวเลขนาทีสีฟ้า (5, 10, 15, ...)</label>' +
        '<label class="chk"><input type="checkbox" id="cSound"' + (muted ? '' : ' checked') + '> 🔔 เปิดเสียงระฆัง</label>' +
        '<div class="clockbtns">' +
        '<button class="btn alt" data-add="-60">−1 ชม.</button><button class="btn alt" data-add="-5">−5 นาที</button>' +
        '<button class="btn alt" data-add="5">+5 นาที</button><button class="btn alt" data-add="60">+1 ชม.</button></div>' +
      '</div></div>' +
      '<div class="clockinfo">' +
      '<div class="digital" id="dig" aria-live="polite">07:00</div>' +
      '<div class="missionarea">' +
        '<div class="lvls" role="group" aria-label="ระดับภารกิจ">' + LEVELS.map(function (n, i) {
          return '<button class="lvl' + (level === i + 1 ? ' on' : '') + '" data-lvl="' + (i + 1) + '">ระดับ ' + (i + 1) + '<small>' + n + '</small></button>';
        }).join('') + '</div>' +
        '<div class="clockbtns"><button class="btn" id="cMission">🎯 ภารกิจตั้งเวลา</button></div>' +
        '<div class="mstat" id="mStat" hidden></div>' +
        '<div class="mission" id="mBox" hidden></div>' +
      '</div>' +
      '<div class="readas"><div id="rFormal"></div><div id="rDot"></div><div id="rEn"></div><div class="spokenrow"><span class="big" id="rSpoken"></span><button class="btn sm" id="cSay" title="อ่านเวลาออกเสียง">🔊 อ่านเวลา</button></div><div id="rPeriod"></div><div class="hint" id="rHint"></div></div>' +
      '</div></div>' +
      '<details class="knowbox"><summary>💡 รู้หรือไม่? ทำไมเรียก <b>โมง</b> <b>ทุ่ม</b> <b>ตี</b></summary>' +
        '<div class="knowbody">' +
        '<button class="btn sm" id="cKnow" title="ฟังเรื่องเล่า">🔊 ฟังเรื่องเล่า</button>' +
        '<p>สมัยก่อนยังไม่มีนาฬิกาทุกบ้าน คนไทยจึง<b>ตีเครื่องดนตรีให้ได้ยินเสียง</b>เพื่อบอกเวลา</p>' +
        '<ul>' +
        '<li>☀️ <b>กลางวัน</b> ตี<b>ฆ้อง</b> ดัง "โหม่ง" เลยเรียกว่า <b>โมง</b> เช่น บ่ายโมง 4 โมงเย็น</li>' +
        '<li>🌙 <b>หัวค่ำ</b> ตี<b>กลอง</b> ดัง "ตุ้ม" เลยเรียกว่า <b>ทุ่ม</b> 1 ทุ่ม = 19.00 น. ถึง 5 ทุ่ม = 23.00 น.</li>' +
        '<li>🌃 <b>เที่ยงคืน</b> เรียกว่า <b>สองยาม</b> เพราะคนเฝ้ายามผลัดเวรกันมาแล้ว 2 รอบ</li>' +
        '<li>⭐ <b>หลังเที่ยงคืน</b> เรียกว่า <b>ตี</b> ตามการตีบอกเวลาตอนดึก ตี 1 = 01.00 น. ถึงตี 5 = 05.00 น.</li>' +
        '</ul>' +
        '<p>วันหนึ่งแบ่งเป็น 4 ช่วง ช่วงละ 6 ชั่วโมง ตอน<b>เขียน</b>เราใช้แบบ 24 นาฬิกา เช่น 19.00 น. ส่วนตอน<b>พูด</b>ยังใช้ โมง ทุ่ม ตี กันอยู่</p>' +
        '</div></details>' +
      '<div class="tip">💡 <b>วิธีอ่าน:</b> ดู<b>เข็มสั้น</b>ก่อนว่าผ่านเลขอะไรมาแล้ว นั่นคือชั่วโมง แล้วดู<b>เข็มยาว</b> นับทีละ 5 คือ 5, 10, 15, ... นั่นคือนาที ' +
      'ถ้าเข็มสั้นอยู่ระหว่างเลข 3 กับ 4 ให้ตอบ <b>3</b> เพราะยังเดินไปไม่ถึงเลข 4</div>' +
      '<div class="actions"><a class="btn alt" href="javascript:history.back()">↩ กลับ</a></div>');
    var root = app.querySelector('.clockwrap');

    var svg = app.querySelector('.clk'), secHand;
    function grabHands() { svg = app.querySelector('.clk'); secHand = svg.querySelector('.sh'); bindDrag(); }

    function draw() {
      checkMission();
      var m = T % 60, hh = Math.floor(T / 60);
      turn(svg, T);
      app.querySelector('#dig').textContent = pad(hh) + ':' + pad(m) + (showSec ? ':' + pad(S) : '');
      secHand.setAttribute('transform', 'rotate(' + (S * 6) + ' 180 180)');
      app.querySelector('#rFormal').textContent = formal(T);
      app.querySelector('#rDot').textContent = 'เขียนว่า ' + dotted(T);
      app.querySelector('#rSpoken').textContent = spoken(T);
      app.querySelector('#rEn').innerHTML = '🇬🇧 แบบฝรั่ง: <b>' + ampm(T, showSec ? S : null) + '</b> <span class="hint">(' + (hh < 12 ? 'AM = ก่อนเที่ยงวัน' : 'PM = หลังเที่ยงวัน') + ')</span>';
      var p = period(T);
      app.querySelector('#rPeriod').textContent = p.icon + ' ' + p.name;
      app.querySelector('#rHint').innerHTML = hh >= 13 ? 'หลังเที่ยงวัน เข็มสั้นเดินรอบที่ 2 แล้ว: ' + (hh - 12) + ' + 12 = <b>' + hh + ' นาฬิกา</b>' :
        hh === 0 ? 'เที่ยงคืน เขียนได้ทั้ง 24.00 น. และ 00.00 น.' : '';
    }

    function setT(nt) {
      var old = T;
      T = mod(nt, 1440);
      if (nt !== old && (Math.floor(nt / 60) !== Math.floor(old / 60) || mod(nt, 60) === 0)) ring();
      draw();
    }
    function ring() {
      var now = Date.now();
      if (muted || now - lastRing < 300) return;
      lastRing = now; bell(660);
    }

    function bindDrag() { // ลากเข็ม
      drag(svg, { get: function () { return T; }, set: setT, step: function () { return step; }, off: locked, down: audio,
        on: function (v) { dragging = v; } });
    }
    var dragging = false;

    /* ---------- ภารกิจ 4 ระดับ ---------- */
    function rnd(n) { return Math.floor(Math.random() * n); }
    function randMin() {
      if (Math.random() < (step === 1 ? 0.2 : 0.4)) return [0, 15, 30, 45][rnd(4)];
      return step === 1 ? rnd(60) : rnd(12) * 5;
    }
    function randTime() { return (6 + rnd(16)) * 60 + randMin(); }
    function locked() { return !!(mission && mission.read && !mission.done); }
    function hideAns(on) { root.classList.toggle('hideans', !!on); }
    function stat() {
      var el = app.querySelector('#mStat'); el.hidden = false;
      el.innerHTML = '⭐ ได้ดาว <b>' + stars + '</b> ดวง &nbsp; 🔥 ถูกติดกัน <b>' + streak + '</b> ข้อ';
    }
    function newMission() {
      if (mission && !mission.done) streak = 0; // ข้ามข้อ
      var box = app.querySelector('#mBox'), t, html;
      box.hidden = false; box.className = 'mission';
      if (level === 1) {
        t = randTime(); if (t % 720 === T % 720) t = mod(t + 65, 1440);
        mission = { t: t, done: false };
        html = '🎯 หมุนเข็มให้เป็น <b>' + spoken(t) + '</b> (' + dotted(t) + ')<div class="hint">บ่ายหรือกลางคืน หน้าปัดก็เหมือนตอนเช้า หมุนให้ตรงก็ถูก</div>';
      } else if (level === 2) {
        t = randTime(); if (t % 720 === T % 720) t = mod(t + 65, 1440);
        mission = { t: t, done: false };
        html = '🎯 หมุนเข็มให้เป็น <b>' + spoken(t) + '</b> <button class="btn sm" id="mSay">🔊 ฟัง</button>' +
          '<div class="hint">ไม่บอกตัวเลขแล้ว ลองคิดเองว่าเข็มสั้นกับเข็มยาวต้องชี้ที่ไหน</div>';
      } else if (level === 3) {
        var st = randTime(), ds = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 75, 90, 105, 120, 150];
        var d = ds[rnd(ds.length)];
        if (step === 1 && Math.random() < 0.4) d += 1 + rnd(4);
        T = st; S = 0;
        mission = { t: mod(st + d, 1440), done: false, start: st, d: d };
        html = '🎯 ตอนนี้ <b>' + dotted(st) + '</b> (' + spoken(st) + ')<br>อีก <b>' + dur(d) + '</b> จะเป็นกี่โมง หมุนเข็มให้ดู' +
          '<div class="hint">นับต่อจากเวลาตอนนี้ ถ้าเกิน 60 นาที ชั่วโมงจะเพิ่มขึ้น 1 · อยากแข่งจับเวลา เล่น <a href="#/game/detect">เกมนักสืบเวลา</a></div>';
      } else {
        t = randTime(); T = t; S = 0;
        var h12 = Math.floor(t / 60), m = t % 60, cand = [mod(t + 60, 1440), mod(t - 60, 1440), mod(t + 5, 1440), mod(t - 5, 1440)];
        if (m % 5 === 0 && m) { // อ่านเข็มยาวเป็นตัวเลขบนหน้าปัด เช่น ชี้เลข 3 อ่านเป็น 3 นาที
          cand.unshift(h12 * 60 + m / 5);
        }
        var swapH = m / 5; // สลับเข็ม
        if (m % 5 === 0 && swapH >= 1) cand.unshift((swapH + (h12 >= 12 ? 12 : 0)) * 60 + (h12 % 12) * 5);
        var opts = [t];
        cand.forEach(function (c) { if (opts.length < 4 && opts.indexOf(c) < 0 && Math.floor(c / 60) % 24 === Math.floor(c / 60)) opts.push(c); });
        while (opts.length < 4) { var x = mod(t + (rnd(2) ? 1 : -1) * (10 + rnd(5) * 5), 1440); if (opts.indexOf(x) < 0) opts.push(x); }
        opts.sort(function () { return Math.random() - 0.5; });
        mission = { t: t, done: false, read: true };
        html = '🎯 ดูหน้าปัด ตอนนี้เป็น<b>' + period(t).name + '</b> นาฬิกาบอกเวลาเท่าไร' +
          '<div class="mchoices">' + opts.map(function (o) { return '<button class="btn alt mchoice" data-t="' + o + '">' + dotted(o) + '</button>'; }).join('') + '</div>';
      }
      box.innerHTML = html;
      hideAns(level >= 2);
      stat();
    }
    function win() {
      mission.done = true; T = mission.t; stars++; streak++;
      hideAns(false);
      var box = app.querySelector('#mBox');
      box.className = 'mission ok';
      box.innerHTML = '✅ ถูกต้อง เก่งมาก! หน้าปัดนี้คือ <b>' + spoken(T) + '</b> (' + dotted(T) + ')' +
        (mission.d ? '<div class="hint">' + dotted(mission.start) + ' + ' + dur(mission.d) + ' = ' + dotted(T) + '</div>' : '') +
        (streak && streak % 5 === 0 ? '<div class="trophy">🏆 สุดยอด! ถูกติดกัน ' + streak + ' ข้อแล้ว</div>' : '') +
        '<div class="clockbtns"><button class="btn green" id="mNext">🎯 ภารกิจต่อไป</button></div>';
      stat();
      if (!muted) { bell(880); setTimeout(function () { bell(1175); }, 180); }
    }
    function checkMission() {
      if (!mission || mission.done || mission.read || T % 720 !== mission.t % 720) return;
      win();
    }
    function pickChoice(b) {
      if (!locked()) return;
      if (Number(b.getAttribute('data-t')) === mission.t) { win(); draw(); return; }
      b.classList.add('wrong'); b.disabled = true; streak = 0; stat();
      var hint = app.querySelector('#mBox .hint');
      if (!hint) app.querySelector('#mBox').insertAdjacentHTML('beforeend', '<div class="hint">ยังไม่ใช่ ลองดูเข็มสั้นก่อน ว่าผ่านเลขอะไรมาแล้ว แล้วค่อยนับเข็มยาวทีละ 5</div>');
    }
    function setLevel(n) {
      level = n; try { localStorage.setItem('clockLevel', String(n)); } catch (x) {}
      [].forEach.call(app.querySelectorAll('.lvl'), function (b) { b.classList.toggle('on', Number(b.getAttribute('data-lvl')) === n); });
      mission = null; hideAns(false);
      var box = app.querySelector('#mBox'); box.hidden = true; box.innerHTML = '';
      draw();
    }
    root.mission = function () { return mission; };

    var KNOW_STORY = 'รู้หรือไม่ สมัยก่อน บ้านคนไทยยังไม่มีนาฬิกาทุกบ้าน ' +
      'คนในวังและในวัดจึงตีเครื่องดนตรีให้ทุกคนได้ยินเสียง เพื่อบอกว่าตอนนี้กี่โมงแล้ว ' +
      'ตอนกลางวันเขาตีฆ้อง เสียงดัง โหม่ง โหม่ง คนเลยเรียกเวลากลางวันว่า โมง เช่น บ่ายโมง สี่โมงเย็น ' +
      'พอตกค่ำ เขาเปลี่ยนมาตีกลอง เสียงดัง ตุ้ม ตุ้ม คนเลยเรียกเวลาหัวค่ำว่า ทุ่ม หนึ่งทุ่มคือหนึ่งชั่วโมงหลังหกโมงเย็น ก็คือสิบเก้านาฬิกา ' +
      'ตอนกลางคืนมีคนเฝ้ายาม ผลัดเวรกันเป็นรอบ พอถึงเที่ยงคืนผลัดไปแล้วสองรอบ เลยเรียกเที่ยงคืนว่า สองยาม ' +
      'หลังเที่ยงคืนจนถึงก่อนสว่าง เรียกว่า ตี เช่น ตีหนึ่ง ตีสอง เพราะยังตีบอกเวลาทีละครั้งสองครั้งตอนดึก ' +
      'ทุกวันนี้ เวลาเขียน เราใช้แบบยี่สิบสี่นาฬิกา เช่น สิบเก้านาฬิกา แต่เวลาพูดกับคนในบ้าน เรายังพูดว่า หนึ่งทุ่ม เหมือนคนสมัยก่อน';
    app.querySelector('#cKnow').addEventListener('click', function () { h.speak(KNOW_STORY, 'th-TH', RATE); });
    root.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-add')) { if (locked()) return; audio(); setT(T + Number(t.getAttribute('data-add'))); }
      else if (t.hasAttribute('data-lvl')) setLevel(Number(t.getAttribute('data-lvl')));
      else if (t.classList.contains('mchoice')) pickChoice(t);
      else if (t.id === 'mSay' && mission) h.speak(['หมุนเข็มให้เป็น'].concat(sayParts(mission.t)), 'th-TH', RATE);
      else if (t.id === 'cSay') h.speak(['ตอนนี้เวลา'].concat(sayParts(T), ['หรือ'], formalParts(T)), 'th-TH', RATE);
      else if (t.id === 'cMission' || t.id === 'mNext') { newMission(); draw(); }
    });
    app.querySelector('#cStep').addEventListener('change', function (e) {
      step = e.target.checked ? 5 : 1;
      if (step === 5 && T % 5) { T = T - T % 5; draw(); }
      if (step === 5 && mission && !mission.done && !mission.read && mission.t % 5) { newMission(); draw(); }
    });
    app.querySelector('#cSound').addEventListener('change', function (e) {
      muted = !e.target.checked;
      try { localStorage.setItem('clockMute', muted ? '1' : '0'); } catch (x) {}
      if (!muted) bell(660);
    });
    /* ---------- เข็มวินาที: นาฬิกาเดินเอง ครบ 60 วินาที เข็มยาวขยับ 1 นาที ---------- */
    function tickSec() {
      if (!document.body.contains(svg)) { clearInterval(secTimer); secTimer = null; return; }
      if (dragging || locked()) return;
      S++;
      if (S >= 60) { S = 0; setT(T + 1); } else draw();
    }
    root.tickSec = tickSec;
    app.querySelector('#cSec').addEventListener('change', function (e) {
      showSec = e.target.checked;
      secHand.style.display = showSec ? '' : 'none';
      clearInterval(secTimer); secTimer = null;
      if (showSec) secTimer = setInterval(tickSec, 1000); else S = 0;
      draw();
    });
    app.querySelector('#cMin').addEventListener('change', function (e) {
      showMin = e.target.checked;
      app.querySelector('#face').innerHTML = faceSvg(showMin, showSec); grabHands(); draw();
    });

    grabHands(); draw();
  };
  window.Games.clock.label = 'นาฬิกาหมุนเล่น';
  window.Games.clock.spoken = spoken; window.Games.clock.ampm = ampm; // ให้ทดสอบได้
})();
