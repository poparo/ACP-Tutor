/* เกมจัดกระเป๋า ขึ้นลิฟต์ Pack & Lift (ป.1): เลือกของให้น้ำหนักรวมใกล้เกณฑ์ที่สุดโดยไม่เกิน แล้วบวกน้ำหนักรวม ใช้เครื่องเล่นใน stepgame.js
   น้ำหนักทุกตัวเก็บเป็นกรัม คำตอบที่ถูก = ผลรวมที่มากที่สุดที่ไม่เกินเกณฑ์ (เลือกของคนละชุดแต่รวมได้เท่ากันก็ถูก) */
(function () {
  'use strict';
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function th(n) { return n >= 1000 ? Math.floor(n / 1000) + ',' + ('00' + n % 1000).slice(-3) : String(n); }
  function kk(g) { var k = Math.floor(g / 1000), h = g % 1000 / 100; return [k ? k + ' กก.' : '', h ? h + ' ขีด' : ''].filter(Boolean).join(' ') || '0 กก.'; }
  // [รูป, ชื่อ, เบาสุด, หนักสุด] ง่าย/กลาง = กก. ยาก = ขีด
  var BAG = [['👟', 'รองเท้า', 1, 2], ['🧸', 'ตุ๊กตา', 1, 3], ['📷', 'กล้อง', 1, 3], ['💻', 'คอมพิวเตอร์', 2, 4], ['👕', 'เสื้อผ้า', 2, 6], ['📚', 'หนังสือ', 2, 8], ['🎸', 'กีตาร์', 3, 6], ['🍉', 'แตงโม', 3, 7], ['🎁', 'ของขวัญ', 1, 9], ['⛺', 'เต็นท์', 4, 9]];
  var BAGH = [['👟', 'รองเท้า', 4, 10], ['🧸', 'ตุ๊กตา', 2, 9], ['📷', 'กล้อง', 4, 12], ['💻', 'คอมพิวเตอร์', 12, 25], ['👕', 'เสื้อผ้า', 3, 9], ['📚', 'หนังสือ', 3, 19], ['⚽', 'ลูกบอล', 4, 6], ['🥥', 'มะพร้าว', 8, 18], ['🎁', 'ของขวัญ', 3, 25]];
  var ANIM = [['🐱', 'แมว', 3, 7], ['🦊', 'จิ้งจอก', 5, 10], ['🐒', 'ลิง', 6, 14], ['🐧', 'เพนกวิน', 8, 20], ['🐶', 'หมา', 8, 30], ['🐐', 'แพะ', 20, 45], ['🐑', 'แกะ', 30, 60], ['🐷', 'หมู', 40, 75], ['🐼', 'แพนด้า', 60, 90]];

  function pick(kind, level) { // → { items, max, best, sets }
    var n = level === 'easy' ? 4 : 5, tries = 0;
    for (;;) {
      var its, max, u = 1000, bag = kind === 'bag';
      if (bag && level === 'hard') { its = mix(BAGH); u = 100; max = rnd(2, 5) * 1000; }
      else if (bag) { its = mix(level === 'easy' ? BAG.slice(0, 9) : BAG); max = (level === 'easy' ? rnd(6, 10) : rnd(11, 20)) * 1000; }
      else { its = mix(level === 'easy' ? ANIM.slice(0, 7) : ANIM); max = (level === 'easy' ? rnd(4, 6) * 10 : level === 'mid' ? rnd(5, 10) * 10 : rnd(10, 16) * 10) * 1000; }
      its = its.slice(0, n).map(function (a, i) {
        var v = rnd(a[2], a[3]); if (!bag && level === 'easy') v = Math.max(5, Math.round(v / 5) * 5);
        var g = v * u; return { e: a[0], n: a[1], g: g, i: i, t: !bag || level !== 'hard' ? v + ' กก.' : g > 1000 && g % 1000 && i % 2 ? kk(g) : i % 3 === 2 ? th(g) + ' กรัม' : g % 1000 ? v + ' ขีด' : kk(g) };
      });
      var best = 0, sets = [], all = 0, m, s, c;
      its.forEach(function (x) { all += x.g; });
      for (m = 1; m < 1 << n; m++) {
        s = c = 0; its.forEach(function (x, i) { if (m >> i & 1) { s += x.g; c++; } });
        if (s > max || s < best) continue;
        if (s > best) { best = s; sets = []; }
        sets.push({ m: m, c: c });
      }
      // เริ่มจากหนักสุดแล้วใส่เท่าที่ใส่ได้ ต้องไม่ใช่คำตอบ (ระดับยาก) จะได้ลองสลับจริง
      var gr = 0; its.slice().sort(function (a, b) { return b.g - a.g; }).forEach(function (x) { if (gr + x.g <= max) gr += x.g; });
      var ok = all > max && best >= max * .85 && sets.length <= 2 && sets.every(function (x) { return x.c >= 2 && x.c <= 3; }) && (level !== 'easy' || best === max) && (level !== 'hard' || gr !== best) && its.filter(function (x) { return x.g < max; }).length === n;
      if (ok || ++tries > 4000 && best && all > max && sets[0].c > 1) return { items: its, max: max, best: best, sets: sets };
    }
  }

  function scene(kind, on, max, tap) { // กระเป๋าเปิด หรือตู้ลิฟต์ พร้อมของที่ใส่แล้ว
    var bag = kind === 'bag', s = '', w = Math.min(118, 470 / (on.length || 1));
    on.forEach(function (x, j) {
      var cx = 300 + (j - (on.length - 1) / 2) * w;
      s += '<g' + (tap ? ' class="tap" data-out="' + x.i + '"' : '') + '><rect x="' + (cx - w / 2) + '" y="112" width="' + w + '" height="136" fill="transparent"/><text x="' + cx + '" y="196" font-size="' + Math.min(74, w * .72) + '" text-anchor="middle">' + x.e + '</text><text x="' + cx + '" y="232" font-size="' + (x.t.length > 9 ? 16 : 21) + '" font-weight="700" fill="#1F2937" text-anchor="middle">' + x.t + '</text></g>';
    });
    var sign = '<rect x="150" y="8" width="300" height="42" rx="21" fill="#D92D20"/><text x="300" y="37" font-size="23" font-weight="700" fill="#fff" text-anchor="middle">ห้ามเกิน ' + kk(max) + '</text>';
    return '<svg class="sg-svg" viewBox="0 0 600 290" role="img" aria-label="' + (bag ? 'กระเป๋าเดินทาง' : 'ลิฟต์') + '">' + (bag ?
      '<path d="M250 78v-14a10 10 0 0 1 10 -10h80a10 10 0 0 1 10 10v14" fill="none" stroke="#7A4B2A" stroke-width="11"/><rect x="34" y="76" width="532" height="196" rx="26" fill="#B7713C"/><rect x="50" y="92" width="500" height="164" rx="16" fill="#FFF1DC"/><rect x="92" y="262" width="34" height="20" rx="6" fill="#5C3A21"/><rect x="474" y="262" width="34" height="20" rx="6" fill="#5C3A21"/>' :
      '<rect x="24" y="56" width="552" height="226" rx="10" fill="#667085"/><rect x="50" y="70" width="500" height="200" fill="#EAF6FF"/><rect x="50" y="250" width="500" height="20" fill="#98A2B3"/><path d="M50 70h26v200h-26zM524 70h26v200h-26z" fill="#CBD5E1"/>') + sign + (s || (tap ? '<text x="300" y="186" font-size="23" fill="#667085" text-anchor="middle">' + (bag ? 'ยังไม่มีของ' : 'ยังไม่มีใครขึ้น') + '</text>' : '')) + '</svg>';
  }
  function meter(sum, max, unit) { // แถบน้ำหนัก แบ่งช่องให้นับได้
    var n = max / unit, p = Math.min(100, sum / max * 100);
    return '<div class="pk-m' + (sum > max ? ' over' : sum === max ? ' full' : '') + '" style="--n:' + n + '"><i style="width:' + p + '%"></i><b>' + (sum > max ? 'เกินแล้ว' : '1 ช่อง = ' + kk(unit)) + '</b></div>';
  }

  function game(kind, level) {
    return function () {
      var p = pick(kind, level), put = [], bag = kind === 'bag', hard = bag && level === 'hard', verb = bag ? 'ใส่' : 'ให้ขึ้น';
      function sum() { return put.reduce(function (a, i) { return a + p.items[i].g; }, 0); }
      function on() { return put.map(function (i) { return p.items[i]; }); }
      function plus() { return on().map(function (x) { return x.t; }).join(' + '); }
      var steps = [{ put: 1, tries: 3, text: (bag ? 'เลือกของใส่กระเป๋า' : 'เลือกว่าใครขึ้นลิฟต์') + ' ให้หนัก<b>ใกล้ ' + kk(p.max) + ' ที่สุด</b> แต่ห้ามเกิน', btn: bag ? '🧳 ปิดกระเป๋า' : '🛗 ปิดประตูลิฟต์',
        ok: p.best === p.max ? 'พอดีเลย' : 'ใช่แล้ว ใกล้ที่สุดและไม่เกิน', empty: bag ? 'กดของข้างล่างเพื่อใส่กระเป๋าก่อนนะ' : 'กดสัตว์ข้างล่างเพื่อให้ขึ้นลิฟต์ก่อนนะ',
        check: function () {
          var x = sum(); if (!x) return null;
          return x === p.best || (x > p.max ? 'รวมได้ ' + kk(x) + ' <b>เกินไป ' + kk(x - p.max) + '</b> เอาออกบางตัว' : 'รวมได้ ' + kk(x) + ' ยังไม่เกิน แต่มีแบบที่<b>ใกล้กว่านี้</b> ลองสลับดู');
        },
        solve: function () { var m = p.sets[0].m; put = p.items.filter(function (x, i) { return m >> i & 1; }).map(function (x) { return x.i; }); },
        get why() { return verb + ' ' + on().map(function (x) { return x.n; }).join(' กับ ') + ' จะใกล้ที่สุด'; },
        bind: function (app, api) {
          app.querySelectorAll('[data-in]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-in'); if (put.indexOf(i) < 0) put.push(i); else put.splice(put.indexOf(i), 1); api.draw(); }; });
          app.querySelectorAll('[data-out]').forEach(function (b) { b.onclick = function () { put.splice(put.indexOf(+b.getAttribute('data-out')), 1); api.draw(); }; });
        } },
      { get text() { return 'รวมกันหนักเท่าไร ' + plus() + ' = ?'; }, fields: hard ? [{ u: 'กก.', ans: Math.floor(p.best / 1000) }, { u: 'ขีด', ans: p.best % 1000 / 100 }] : [{ u: 'กก.', ans: p.best / 1000 }], ok: 'รวมหนัก ' + kk(p.best),
        get hint() { return hard ? 'เปลี่ยนเป็นขีดก่อน ' + on().map(function (x) { return x.g / 100; }).join(' + ') + ' แล้ว 10 ขีด เท่ากับ 1 กก.' : on().length > 2 ? 'บวกทีละตัว ' + on()[0].g / 1000 + ' + ' + on()[1].g / 1000 + ' = ' + (on()[0].g + on()[1].g) / 1000 + ' แล้วบวกอีก ' + on()[2].g / 1000 : 'เริ่มจากตัวมาก แล้วนับเพิ่มด้วยตัวน้อย'; }, get why() { return 'เพราะ ' + (hard ? on().map(function (x) { return x.g / 100; }).join(' + ') + ' = ' + p.best / 100 + ' ขีด' : on().map(function (x) { return x.g / 1000; }).join(' + ') + ' = ' + p.best / 1000); } }];
      var left = p.max - p.best;
      if (left) steps.push({ text: 'ยังรับได้อีกเท่าไร ' + kk(p.max) + ' − ' + kk(p.best) + ' = ?', fields: left % 1000 ? [{ u: 'ขีด', ans: left / 100 }] : [{ u: 'กก.', ans: left / 1000 }],
        hint: hard ? kk(p.max) + ' เท่ากับ ' + p.max / 100 + ' ขีด ลบ ' + p.best / 100 + ' ขีด' : 'นับเพิ่มจาก ' + p.best / 1000 + ' ไปถึง ' + p.max / 1000, why: 'เพราะ ' + (hard ? p.max / 100 + ' − ' + p.best / 100 : p.max / 1000 + ' − ' + p.best / 1000) + ' = ' + (hard ? left / 100 + ' ขีด' : left / 1000) });
      return { key: p.max + ':' + p.items.map(function (x) { return x.g; }).sort().join(), head: bag ? 'จัดกระเป๋า' : 'ขึ้นลิฟต์', steps: steps, p: p, sum: 'รวม ' + kk(p.best) + (left ? ' ไม่เกิน ' + kk(p.max) : ' พอดี ' + kk(p.max)), get more() { return plus() + ' = ' + kk(p.best); },
        view: function (s) {
          var act = !!(s && s.put), unit = kind === 'lift' ? 5000 : 1000;
          return scene(kind, on(), p.max, act) + (level === 'easy' ? meter(sum(), p.max, unit) : '') + (act ? '<div class="pk-t">' + p.items.map(function (x) {
            var u = put.indexOf(x.i) >= 0;
            return '<button class="pk-i' + (u ? ' on' : '') + '" data-in="' + x.i + '" aria-pressed="' + u + '"><span>' + x.e + '</span><small>' + x.n + '</small><b>' + x.t + '</b></button>';
          }).join('') + '</div>' : '');
        } };
    };
  }
  function lv(name, icon, desc, make) { return { name: name, icon: icon, desc: desc, make: make }; }
  window.Games = window.Games || {};
  window.Games.pack = window.StepGame({
    icon: '🧳', title: 'จัดกระเป๋า ขึ้นลิฟต์', log: 'จัดกระเป๋า ขึ้นลิฟต์',
    intro: 'รอบละ 5 ข้อ • เลือกให้หนัก<b>ใกล้เกณฑ์ที่สุดโดยไม่เกิน</b> • แล้วบวกว่ารวมหนักเท่าไร',
    note: '1 กิโลกรัม = 10 ขีด = 1,000 กรัม',
    tip: 'ลองสลับตัวหนักกับตัวเบาหลายๆ แบบ จะเจอแบบที่ใกล้ที่สุด',
    modes: [
      { id: 'bag', name: 'จัดกระเป๋า', icon: '🧳', levels: { easy: lv('ง่าย', '🐣', 'ไม่เกิน 10 กก. ใส่ได้พอดี', game('bag', 'easy')), mid: lv('กลาง', '🐥', 'ไม่เกิน 20 กก.', game('bag', 'mid')), hard: lv('ยาก', '🦊', 'กก. ขีด กรัม ปนกัน', game('bag', 'hard')) } },
      { id: 'lift', name: 'ขึ้นลิฟต์', icon: '🛗', levels: { easy: lv('ง่าย', '🐣', 'เลขลงตัวที่ 5 กับ 10', game('lift', 'easy')), mid: lv('กลาง', '🐥', 'ไม่เกิน 100 กก.', game('lift', 'mid')), hard: lv('ยาก', '🦊', 'เกิน 100 กก.', game('lift', 'hard')) } }
    ]
  });
})();
