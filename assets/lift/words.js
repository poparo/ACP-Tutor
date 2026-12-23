/* ผีหาของ: คำศัพท์กับตัวสร้างตาราง  คำเลือกมาจากคลังคำใน ACP-Tutor เฉพาะของที่ทำหายได้
   คำอยู่ใน data/games/lift.json ช่อง words แต่ละกลุ่มคือของที่คล้ายกัน ตารางเดียวกันจะไม่หยิบของจากกลุ่มเดียวกันมาเกิน 1 ชิ้น จะได้มีคำตอบเดียว */
(function () {
  var LG = window.LiftGame = window.LiftGame || {};
  var WORDS = [];
  function use(groups) { WORDS.length = 0; (groups || []).forEach(function (l, g) { l.forEach(function (x) { WORDS.push({ w: x.en.toUpperCase(), th: x.th, pic: x.icon, g: g }); }); }); }
  // คำไม่เหมาะ ห้ามเผลอเรียงกันออกมาในตาราง
  var RUDE = 'FUCK SHIT CUNT DICK COCK PUSSY SEX ASS TIT CUM FAG NIG RAPE PORN SLUT ANUS PEE POO PISS DAMN KKK WTF'.split(' ');
  var ALL8 = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];

  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // หยิบคำ n คำ ยาว len[0] ถึง len[1] ตัวอักษร ไม่ซ้ำกลุ่ม ไม่ซ้อนอยู่ในกันและกัน avoid = คำที่เพิ่งเล่นไป
  function pick(n, len, avoid) {
    avoid = avoid || []; var out = [], old = [];
    function add(x) { if (out.length < n && !out.some(function (o) { return o.g === x.g || o.w.indexOf(x.w) >= 0 || x.w.indexOf(o.w) >= 0; })) out.push(x); }
    shuffle(WORDS).forEach(function (x) { if (x.w.length < len[0] || x.w.length > len[1]) return; if (avoid.indexOf(x.w) >= 0) old.push(x); else add(x); }); old.forEach(add); return out;
  }
  // นับว่าคำนี้อยู่ในตารางกี่ที่ ดูครบ 8 ทิศ
  function count(g, w) {
    var n = 0, r, c, k; for (r = 0; r < g.length; r++) for (c = 0; c < g[0].length; c++) if (g[r][c] === w[0]) ALL8.forEach(function (d) { for (k = 1; k < w.length; k++) { var y = r + d[0] * k, x = c + d[1] * k; if (!g[y] || g[y][x] !== w[k]) return; } n++; });
    return n;
  }
  /* หาคำซ่อน: o = { n จำนวนคำ, len, rows, cols, dirs ทิศที่ใช้ได้ 2 หรือ 8, decoy จำนวนคำหลอกที่ผิดไปตัวเดียว, sly ใช้ตัวอักษรที่ดูคล้ายคำจริงมาเติม } */
  function hunt(o, avoid) {
    for (var t = 0; t < 400; t++) {
      var ws = pick(o.n, [o.len[0], Math.min(o.len[1], Math.max(o.rows, o.cols))], avoid), g = [], r, c, put = [], ok = true, dirs = ALL8.slice(0, o.dirs), fakes = [];
      for (r = 0; r < o.rows; r++) { g.push([]); for (c = 0; c < o.cols; c++) g[r].push(''); }
      var place = function (w, ds) {
        var spots = []; for (var y = 0; y < o.rows; y++) for (var x = 0; x < o.cols; x++) ds.forEach(function (d) {
          var ey = y + d[0] * (w.length - 1), ex = x + d[1] * (w.length - 1), hit = 0; if (ey < 0 || ex < 0 || ey >= o.rows || ex >= o.cols) return;
          for (var k = 0; k < w.length; k++) { var q = g[y + d[0] * k][x + d[1] * k]; if (q && q !== w[k]) return; if (q) hit++; } if (hit < w.length) spots.push([y, x, d]); });
        if (!spots.length) return null; var s = spots[rnd(spots.length)]; for (var k = 0; k < w.length; k++) g[s[0] + s[2][0] * k][s[1] + s[2][1] * k] = w[k];
        return { r: s[0], c: s[1], d: s[2], n: w.length };
      };
      // ทิศวนไปเรื่อยๆ แต่ละตารางจะได้มีทั้งเฉียงและกลับหลัง ไม่ใช่แนวนอนหมด
      var turn = o.dirs === 8 ? shuffle([[ALL8[2], ALL8[3]], [ALL8[4], ALL8[5]], [ALL8[6], ALL8[7]]]) : [];
      shuffle(ws).sort(function (a, b) { return b.w.length - a.w.length; }).forEach(function (x, i) { if (!ok) return; var p = (turn[i] && place(x.w, turn[i])) || place(x.w, dirs); if (!p) { ok = false; return; } p.word = x; put.push(p); });
      if (!ok || put.length < o.n) continue;
      for (var i = 0, left = o.decoy || 0; i < 24 && left > 0; i++) { // คำหลอก
        var x = ws[(o.decoy - left) % ws.length].w, at = 1 + rnd(x.length - 1), near = 'AEIOU'.indexOf(x[at]) >= 0 ? 'AEIOU' : 'BDPQRTNMLSCGK', ch = near[rnd(near.length)]; if (ch === x[at]) continue;
        var f = x.slice(0, at) + ch + x.slice(at + 1); if (WORDS.some(function (v) { return v.w === f; }) || fakes.indexOf(f) >= 0) continue; var fp = place(f, dirs); if (fp) { fp.fake = f; fakes.push(f); put.push(fp); left--; }
      }
      if (left > 1) continue;
      var pool = o.sly ? ws.map(function (v) { return v.w; }).join('') : 'ABCDEFGHIJKLMNOPRSTUVWY';
      for (r = 0; r < o.rows; r++) for (c = 0; c < o.cols; c++) if (!g[r][c]) g[r][c] = Math.random() < .75 || !o.sly ? pool[rnd(pool.length)] : 'ABCDEFGHIJKLMNOPRSTUVWY'[rnd(23)];
      if (ws.some(function (v) { return count(g, v.w) !== 1; })) continue;
      if (RUDE.some(function (b) { return count(g, b) > ws.reduce(function (s, v) { return s + (v.w.split(b).length - 1); }, 0); })) continue;
      return { g: g, words: ws, put: put.filter(function (p) { return p.word; }), fakes: put.filter(function (p) { return p.fake; }) };
    }
    return null;
  }

  /* ครอสเวิร์ด: o = { n จำนวนคำ, len, rows, cols } คืน words พร้อมตำแหน่ง (r,c) และ d [0,1]=แนวนอน [1,0]=แนวตั้ง */
  function cross(o, avoid) {
    var best = null;
    for (var t = 0; t < 600 && !(best && t > 60); t++) {
      var ws = pick(o.n, [o.len[0], Math.min(o.len[1], o.cols)], avoid).sort(function (a, b) { return b.w.length - a.w.length; }), m = {}, put = []; if (ws.length < o.n) continue;
      var at = function (y, x) { return m[y + ',' + x]; };
      var fits = function (w, r, c, d) {
        var hit = 0, e = d[0], f = d[1]; if (at(r - e, c - f) || at(r + e * w.length, c + f * w.length)) return 0;
        for (var k = 0; k < w.length; k++) { var y = r + e * k, x = c + f * k, q = at(y, x); if (q) { if (q !== w[k]) return 0; hit++; } else if (at(y + f, x + e) || at(y - f, x - e)) return 0; } return hit;
      };
      var set = function (x, r, c, d) { for (var k = 0; k < x.w.length; k++) m[(r + d[0] * k) + ',' + (c + d[1] * k)] = x.w[k]; put.push({ word: x, r: r, c: c, d: d }); };
      set(ws[0], 0, 0, [0, 1]); var ok = true;
      for (var i = 1; i < ws.length && ok; i++) {
        var sp = [], w = ws[i].w; put.forEach(function (p) { var d = [p.d[1], p.d[0]]; for (var a = 0; a < p.word.w.length; a++) for (var b = 0; b < w.length; b++) if (p.word.w[a] === w[b]) { var r = p.r + p.d[0] * a - d[0] * b, c = p.c + p.d[1] * a - d[1] * b; if (fits(w, r, c, d)) { var bx = box(put.concat({ word: ws[i], r: r, c: c, d: d })); if (bx.h <= o.rows && bx.w <= o.cols) sp.push([r, c, d]); } } });
        if (!sp.length) ok = false; else { var s = sp[rnd(sp.length)]; set(ws[i], s[0], s[1], s[2]); }
      }
      if (!ok) continue; var bb = box(put); put.forEach(function (p) { p.r -= bb.r; p.c -= bb.c; });
      var g = [], y, x; for (y = 0; y < bb.h; y++) { g.push([]); for (x = 0; x < bb.w; x++) g[y].push(at(y + bb.r, x + bb.c) || ''); }
      if (!best || bb.h * bb.w < best.g.length * best.g[0].length) best = { g: g, words: put };
    }
    return best;
  }
  function box(ps) { var a = 99, b = 99, c = -99, d = -99; ps.forEach(function (p) { var n = p.word.w.length - 1; a = Math.min(a, p.r); b = Math.min(b, p.c); c = Math.max(c, p.r + p.d[0] * n); d = Math.max(d, p.c + p.d[1] * n); }); return { r: a, c: b, h: c - a + 1, w: d - b + 1 }; }
  // ตัวอักษรหลอกในถาด ไม่มีอยู่ในคำนั้นเลย
  function extra(w, n) { return shuffle('AEIOULNSTRBCDGKMPHWY'.split('').filter(function (ch) { return w.indexOf(ch) < 0; })).slice(0, n); }
  LG.words = { use: use, list: WORDS, hunt: hunt, cross: cross, extra: extra, count: count };
})();
