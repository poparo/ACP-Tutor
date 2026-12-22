/* รถไฟมาตราตัวสะกด: คำขึ้นตู้รถไฟตามมาตราตัวสะกด ครบทุกคำแล้วรถไฟออก
   คลังคำและค่าของแต่ละระดับอยู่ data/games/matra.json (docs/content-spec.md หัวข้อ 3.1) ใช้โครง round.js */
(function () {
  'use strict';
  var Rnd = window.Rnd;
  function info(R, id) { return R.cfg.matra.filter(function (m) { return m.id === id; })[0]; }
  function words(R) { return R.cfg.words.filter(function (w) { return R.L.groups.indexOf(w.g) >= 0; }); }
  function make(R) {
    var L = R.L, all = words(R), pick = Rnd.mix(L.pool).slice(0, L.cars), ids = L.pool.filter(function (id) { return pick.indexOf(id) >= 0; });
    var l = all.filter(function (w) { return ids.indexOf(w.m) >= 0; }), least = Math.min(3, L.cars, L.wave);
    var w = Rnd.draw(function () { // เลือกมาตราก่อนแล้วค่อยเลือกคำ ทุกมาตราจึงมีโอกาสเท่ากัน อย่างน้อย 3 มาตราในหนึ่งข้อ
      var n = {}, p = []; while (p.length < L.wave) { var m = Rnd.of(ids), x = Rnd.of(l.filter(function (v) { return v.m === m; })); if (p.indexOf(x) >= 0) return null; p.push(x); n[m] = (n[m] || 0) + 1; }
      return Object.keys(n).length >= least && Object.keys(n).every(function (k) { return n[k] <= Math.ceil(L.wave / 2); }) && p;
    }, 'matra ' + L.desc);
    return { key: w.map(function (x) { return x.w; }).join(), items: w, at: 0, cars: ids.map(function (id) { return { m: info(R, id), got: [] }; }) };
  }
  function why(R, x) { // เหตุผลของคำ เช่น "เลข ลงท้ายด้วย ข ออกเสียงเหมือน ก"
    var m = info(R, x.m);
    return x.w + ' ' + (x.why || (x.m === 'กา' ? 'ไม่มีตัวสะกด' : 'ลงท้ายด้วย ' + (x.end ? x.end + ' ออกเสียงเหมือน ' + m.letter : m.letter)));
  }
  function put(i, R) { // คำนี้ขึ้นตู้ที่ i
    var q = R.q, x = q.items[q.at], c = q.cars[i];
    if (R.lock || !c || !x) return;
    if (c.m.id !== x.m) return R.wrong(R.tries ? why(R, x) : 'ยังไม่ใช่ ลองฟังเสียงคำสุดท้ายของ ' + x.w);
    c.got.push(x); q.at++; q.last = i;
    var ok = why(R, x) + ' อยู่' + c.m.name;
    if (q.at < q.items.length) return R.step(ok);
    R.right(ok + ' รถไฟออกได้', 2600);
  }
  var ENGINE = '<svg class="mt-eng" viewBox="0 0 120 100" aria-hidden="true"><g class="mt-puff"><circle cx="34" cy="14" r="8"/><circle cx="48" cy="8" r="6"/><circle cx="60" cy="12" r="5"/></g>' +
    '<path d="M26 26h16l-3 16H29z" fill="#39424e"/><rect x="14" y="40" width="58" height="34" rx="12" fill="#d8453e"/><path d="M66 20h42v54H66z" fill="#b5342f"/><rect x="60" y="14" width="54" height="9" rx="4.500" fill="#39424e"/><rect x="76" y="30" width="22" height="20" rx="4" fill="#ffe9b0"/>' +
    '<circle cx="16" cy="54" r="6" fill="#ffd34d"/><path d="M12 74h100v6H6z" fill="#39424e"/><path d="M12 74L2 92h14l6-18z" fill="#ffd34d"/><rect x="40" y="40" width="5" height="34" fill="#ffd34d"/>' +
    '<g fill="#39424e"><circle cx="36" cy="84" r="12"/><circle cx="64" cy="84" r="12"/><circle cx="96" cy="84" r="12"/></g><g fill="#ffd34d"><circle cx="36" cy="84" r="4.500"/><circle cx="64" cy="84" r="4.500"/><circle cx="96" cy="84" r="4.500"/></g><path d="M36 84h60" stroke="#c9d1da" stroke-width="4"/></svg>';
  window.Games = window.Games || {};
  window.Games.matra = window.RoundGame({
    title: 'รถไฟมาตราตัวสะกด', en: 'Spelling Train', done: 'ผู้โดยสารขึ้นรถไฟครบแล้ว',
    how: 'ดูว่าคำสุดท้ายสะกดด้วยมาตราอะไร แล้วแตะตู้รถไฟมาตรานั้น คำขึ้นครบแล้วรถไฟออก',
    make: make, act: function (a, R) { put(Number(a.slice(1)), R); }, btn: function () { return ''; },
    bad: function (q, R) {
      var L = R.L, l = words(R), seen = {}, e;
      if (q.items.length !== L.wave || q.cars.length !== L.cars) return 'คำหรือตู้ไม่ครบ';
      R.cfg.words.forEach(function (x) {
        var m = info(R, x.m);
        if (seen[x.w]) e = 'คำซ้ำ ' + x.w; seen[x.w] = 1;
        if (!m) e = 'ไม่มีมาตรา ' + x.m;
        else if (!x.why && x.m !== 'กา' && x.w.slice(-1) !== (x.end || m.letter)) e = 'ตัวสะกดไม่ตรงกับคำ ' + x.w;
      });
      L.pool.forEach(function (id) { if (l.filter(function (x) { return x.m === id; }).length < Math.ceil(L.wave / 2)) e = 'คำของ ' + id + ' น้อยไป'; });
      return e || '';
    },
    ask: function () { return '<span class="mt-ask"><b>คำสุดท้าย</b>สะกดด้วยมาตราอะไร</span>'; },
    tell: function (q) { return [q.items[Math.min(q.at, q.items.length - 1)].w, 'คำสุดท้ายสะกดด้วยมาตราอะไร']; },
    more: function (q) { return q.cars.map(function (c) { return c.m.name; }); },
    view: function (q, R) {
      var x = q.items[q.at];
      return '<div class="mt-st"><span class="mt-n">คำที่ <b>' + Math.min(q.at + 1, q.items.length) + '</b> จาก ' + q.items.length + '</span>' +
        '<div class="mt-sign">' + (x ? (R.L.pic && x.e ? '<i aria-hidden="true">' + x.e + '</i>' : '') + '<b>' + x.w + '</b>' : '<b>ออกเดินทาง</b>') + '</div></div>' +
        '<div class="mt-tr' + (x ? '' : ' mt-go') + (q.cars.length === 3 ? ' mt-2' : '') + '" style="--n:' + (q.cars.length + 1) + '"><div class="mt-c">' + ENGINE + '</div>' + q.cars.map(function (c, i) {
          return '<button type="button" class="mt-c" data-ra="b' + i + '" style="--h:' + c.m.hue + '"' + (R.lock ? ' disabled' : '') + '><span class="mt-w">' + c.got.map(function (w, k) { return '<em' + (q.last === i && k === c.got.length - 1 ? ' class="mt-in"' : '') + '>' + w.w + '</em>'; }).join('') + '</span>' +
            '<b>' + c.m.name + '</b>' + (R.L.letter ? '<small>' + c.m.letter + '</small>' : '') + '</button>';
        }).join('') + '</div>';
    }
  });
  window.Games.matra.why = why;
})();
