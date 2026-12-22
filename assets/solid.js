// นักสำรวจรูปทรง Shape Explorer: ของใกล้ตัวหล่นลงมา ปัดหรือแตะกล่องให้ตรงกับทรง
// ของทุกชิ้น กล่อง และความเร็ว อยู่ใน data/games/solid.json · โครงเกมอยู่ใน round.js
(function () {
  'use strict';
  var Rnd = window.Rnd, LN = ' stroke="#1d2a3a" stroke-opacity=".45" stroke-width="1.600" stroke-linejoin="round"';
  function el(cx, cy, rx, ry, f, x) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (x || '') + '/>'; }
  function pa(d, f, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (x || '') + '/>'; }
  function ln(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function dot(l, r, f) { return l.map(function (p) { return el(p[0], p[1], p[2] || r, p[2] || r, p[3] || f); }).join(''); }
  var BLK = '#000" fill-opacity=".14', WHT = '#fff" fill-opacity=".5';

  // แต่ละทรงวาดในกรอบ 100×100: o = { c สีหลัก, c2 สีรอง, size [กว้าง, สูง, ลึก], art ลาย }
  var ART = {
    ball: function (o) {
      var a = {
        football: function () {
          var s = pa('M50 36L63 45 58 60H42L37 45z', '#26303c'), i, t, x, y;
          for (i = 0; i < 5; i++) { t = -Math.PI / 2 + i * Math.PI * 2 / 5; x = 50 + 42 * Math.cos(t); y = 50 + 42 * Math.sin(t); s += ln('M' + (50 + 14 * Math.cos(t)) + ' ' + (50 + 14 * Math.sin(t)) + 'L' + (50 + 27 * Math.cos(t)) + ' ' + (50 + 27 * Math.sin(t)), '#26303c', 2) + dot([[x, y]], 13, '#26303c'); }
          return s;
        },
        basket: function () { return ln('M50 8V92M8 50H92M20 20Q42 50 20 80M80 20Q58 50 80 80', '#4a2a16', 2.6); },
        tennis: function () { return ln('M18 18Q46 50 18 82M82 18Q54 50 82 82', '#fff', 4); },
        globe: function () { return pa('M20 30Q32 14 48 20 52 30 42 36 44 46 34 50 26 44 20 44zM56 42Q70 30 84 40 88 56 74 66 66 78 60 66 62 54 56 50zM34 66Q46 62 48 72 42 86 36 80z', o.c2) + ln('M10 50H90', '#fff" stroke-opacity=".35', 1.5); },
        fruit: function () { return dot([[34, 38], [58, 30], [70, 52], [46, 58], [30, 64], [60, 74]], 1.6, BLK) + pa('M50 12Q62 -2 76 6 68 18 50 12z', '#4c9a4a', LN) + ln('M50 13V6', '#6b4a2a', 3); },
        beach: function () { return pa('M50 50L50 8A42 42 0 0 1 86.400 29zM50 50L86.400 71A42 42 0 0 1 50 92zM50 50L13.600 71A42 42 0 0 1 13.600 29z', o.c2) + dot([[50, 50]], 6, '#fff'); },
        yarn: function () { return ln('M14 36Q50 12 86 38M9 50Q50 24 91 52M12 66Q50 40 88 68M30 14Q62 44 52 91M46 9Q82 44 72 85', '#fff" stroke-opacity=".6', 2.4) + ln('M78 82Q92 92 96 84', o.c, 3); },
        bowling: function () { return dot([[56, 28], [68, 34], [57, 41]], 4.4, '#10151d'); },
        marble: function () { return pa('M20 56Q40 24 58 48T84 42Q76 76 50 66T20 56z', o.c2) + ln('M26 66Q46 44 60 60T80 56', '#fff" stroke-opacity=".8', 3); }
      }[o.art];
      return '<clipPath id="sob"><circle cx="50" cy="50" r="42"/></clipPath><circle cx="50" cy="50" r="42" fill="' + o.c + '"/>' + (o.art === 'fruit' || o.art === 'yarn' ? '' : '<g clip-path="url(#sob)">' + (a ? a() : '') + '</g>') +
        pa('M79 20A42 42 0 1 1 20 79 46 46 0 0 0 79 20z', BLK) + (o.art === 'fruit' || o.art === 'yarn' ? a() : '') + el(34, 27, 10, 6, WHT, ' transform="rotate(-35 34 27)"') + '<circle cx="50" cy="50" r="42" fill="none"' + LN + '/>';
    },
    can: function (o) {
      var w = o.size[0] / 2, h = o.size[1], r = Math.max(4, w * .3), x = 50 - w, X = 50 + w, y = 50 - h / 2 + r / 2, Y = 50 + h / 2 - r / 2, m = (y + Y) / 2;
      function band(a, b, f) { return pa('M' + x + ' ' + a + 'A' + w + ' ' + r + ' 0 0 0 ' + X + ' ' + a + 'V' + b + 'A' + w + ' ' + r + ' 0 0 1 ' + x + ' ' + b + 'z', f); }
      var top = o.top || o.c, a = {
        label: function () { return band(y + 7, Y - 7, o.c2) + el(48, m + r, 12, 7, '#fff') + pa('M58 ' + (m + r) + 'l10 -7v14z', '#fff') + dot([[42, m + r - 1]], 1.6, '#26303c'); },
        soda: function () { return band(y + 9, Y - 5, o.c2) + ln('M' + (x + 4) + ' ' + (Y - 14) + 'Q50 ' + (m - 2) + ' ' + (X - 4) + ' ' + (m - 6), '#fff', 6); },
        drum: function () { var s = '', i, p = []; for (i = 0; i <= 6; i++) p.push((x + 2 + i * (w * 2 - 4) / 6) + ' ' + ((i % 2 ? Y - 6 : y + 12) + r * Math.sqrt(Math.max(0, 1 - Math.pow((i - 3) / 3, 2))) * .8)); s = ln('M' + p.join('L'), '#ffd75e', 3); return band(y, y + 6, '#ffd75e') + band(Y - 6, Y, '#ffd75e') + s; },
        battery: function () { return band(y, y + 16, o.c2) + ln('M50 ' + (m + 8) + 'v14M43 ' + (m + 15) + 'h14', '#fff', 4); },
        candle: function () { return pa('M' + (x + 3) + ' ' + (y + 5) + 'q3 24 6 0', '#fff" fill-opacity=".7'); },
        log: function () { return ln('M' + (x + 8) + ' ' + (y + 18) + 'v' + (h * .4) + 'M50 ' + (y + 24) + 'v' + (h * .5) + 'M' + (X - 9) + ' ' + (y + 16) + 'v' + (h * .35), '#5a3a20" stroke-opacity=".55', 2.4); },
        rib: function () { return ln('M' + x + ' ' + (m - 8) + 'A' + w + ' ' + r + ' 0 0 0 ' + X + ' ' + (m - 8) + 'M' + x + ' ' + (m + 12) + 'A' + w + ' ' + r + ' 0 0 0 ' + X + ' ' + (m + 12), '#fff" stroke-opacity=".55', 3); },
        stripe: function () { return band(y + 10, y + 18, o.c2) + band(Y - 18, Y - 10, o.c2); }
      }[o.art], t = {
        log: function () { return ln('M' + (50 - w * .6) + ' ' + y + 'a' + w * .6 + ' ' + r * .6 + ' 0 1 0 .1 -.1M' + (50 - w * .25) + ' ' + y + 'a' + w * .25 + ' ' + r * .25 + ' 0 1 0 .1 -.1', '#8b5e34', 1.5); },
        roll: function () { return el(50, y, w * .36, r * .36, '#a07c55', LN); },
        battery: function () { return pa('M42 ' + (y - 1) + 'v-6a8 3 0 0 1 16 0v6a8 3 0 0 1 -16 0z', '#d8dee6', LN); },
        candle: function () { return ln('M50 ' + y + 'v-8', '#4b3b2b', 2) + pa('M50 ' + (y - 24) + 'q9 11 0 17 -9 -6 0 -17z', '#ffb02e', LN); },
        soda: function () { return el(50, y + 1, 6, 2.6, '#9aa5b1', LN); }
      }[o.art];
      return pa('M' + x + ' ' + y + 'V' + Y + 'A' + w + ' ' + r + ' 0 0 0 ' + X + ' ' + Y + 'V' + y + 'z', o.c) + (a ? a() : '') + pa('M' + (X - w * .55) + ' ' + (y + r * .8) + 'L' + X + ' ' + y + 'V' + Y + 'A' + w + ' ' + r + ' 0 0 1 ' + (X - w * .55) + ' ' + (Y + r * .9) + 'z', BLK) +
        pa('M' + x + ' ' + y + 'V' + Y + 'A' + w + ' ' + r + ' 0 0 0 ' + X + ' ' + Y + 'V' + y, 'none', LN) + el(50, y, w, r, top, LN) + (t ? t() : '');
    },
    box: function (o) {
      var w = o.size[0], h = o.size[1], d = o.size[2], dx = d * .7, dy = d * .45, x = 50 - (w + dx) / 2, y = 50 - (h - dy) / 2, X = x + w, Y = y + h;
      function face(a, b, c, e, f) { return pa('M' + (x + a * w) + ' ' + (y + b * h) + 'H' + (x + c * w) + 'V' + (y + e * h) + 'H' + (x + a * w) + 'z', f); }
      function side(b, e, f) { return pa('M' + X + ' ' + (y + b * h) + 'l' + dx + ' ' + (-dy) + 'V' + (y + e * h - dy) + 'L' + X + ' ' + (y + e * h) + 'z', f); }
      function top(a, c, f) { return pa('M' + (x + a * w) + ' ' + y + 'l' + dx + ' ' + (-dy) + 'H' + (x + c * w + dx) + 'l' + (-dx) + ' ' + dy + 'z', f); }
      function grid(n) { var s = '', i; for (i = 1; i < n; i++) s += 'M' + (x + w * i / n) + ' ' + Y + 'V' + y + 'l' + dx + ' ' + (-dy) + 'M' + x + ' ' + (y + h * i / n) + 'H' + X + 'l' + dx + ' ' + (-dy) + 'M' + (x + dx * i / n) + ' ' + (y - dy * i / n) + 'h' + w + 'v' + h; return s; }
      var a = {
        milk: function () { return face(0, .55, 1, 1, o.c2) + side(.55, 1, o.c2) + pa('M' + (x + w * .15) + ' ' + (y + h * .12) + 'q8 -4 10 4t-4 8 -8 -4zM' + (x + w * .6) + ' ' + (y + h * .26) + 'q9 -3 8 5t-8 5z', '#26303c') + '<text x="' + (x + w / 2) + '" y="' + (y + h * .84) + '" text-anchor="middle" font-size="' + w * .42 + '" font-weight="700" fill="#fff">นม</text>' + ln('M' + (x + w * .7 + dx * .6) + ' ' + (y - dy * .6) + 'v-14l8 -5', '#e85b5b', 3); },
        gift: function () { return face(.4, 0, .6, 1, o.c2) + top(.4, .6, o.c2) + ln('M' + (50 - dx * .02) + ' ' + (y - dy / 2) + 'q-20 -16 -4 -16 6 4 4 16 -2 -12 6 -16 14 2 -6 16', o.c2, 4); },
        tape: function () { return face(.42, 0, .58, .3, o.c2) + top(.42, .58, o.c2) + ln('M' + (x + w * .1) + ' ' + (Y - 7) + 'h10M' + (x + w * .1) + ' ' + (Y - 12) + 'h16', '#7a5630', 2); },
        fridge: function () { return ln('M' + x + ' ' + (y + h * .34) + 'H' + X + 'l' + dx + ' ' + (-dy), '#1d2a3a" stroke-opacity=".5', 2) + ln('M' + (x + w * .15) + ' ' + (y + h * .14) + 'v' + h * .12 + 'M' + (x + w * .15) + ' ' + (y + h * .42) + 'v' + h * .2, '#6b7886', 3.5); },
        book: function () { return side(.06, .94, '#fbf6e6') + ln('M' + X + ' ' + (y + h * .3) + 'l' + dx + ' ' + (-dy) + 'M' + X + ' ' + (y + h * .5) + 'l' + dx + ' ' + (-dy) + 'M' + X + ' ' + (y + h * .7) + 'l' + dx + ' ' + (-dy), '#b9ac8b', 1) + face(.16, .16, .84, .4, o.c2) + ln('M' + (x + w * .25) + ' ' + (y + h * .28) + 'h' + w * .5, '#26303c', 2.4); },
        band: function () { return face(0, 0, .45, 1, o.c2) + top(0, .45, o.c2); },
        dice: function () { var p = [], t = [[.27, .27], [.73, .27], [.5, .5], [.27, .73], [.73, .73]]; t.forEach(function (q) { p.push([x + q[0] * w, y + q[1] * h]); }); return dot(p, w * .085, '#26303c') + el(x + w / 2 + dx / 2, y - dy / 2, w * .13, dy * .22, '#e8464b') + dot([[X + dx * .3, y + h * .62], [X + dx * .7, y + h * .1]], w * .07, '#26303c'); },
        cube: function () { var c = ['#e8464b', '#3c82d9', '#f6cb4f', '#3fae68', '#f59f2c', '#ffffff'], s = '', i, j; for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) s += face(i / 3, j / 3, (i + 1) / 3, (j + 1) / 3, c[(i * 2 + j * 5 + i * j) % 6]); for (i = 0; i < 9; i++) { var u = (i % 3) / 3, v = Math.floor(i / 3) / 3, e = 1 / 3; s += pa('M' + (X + dx * u) + ' ' + (y + h * v - dy * u) + 'l' + dx * e + ' ' + (-dy * e) + 'v' + h * e + 'l' + (-dx * e) + ' ' + dy * e + 'z', c[(i * 4 + 1) % 6]) + pa('M' + (x + w * u + dx * v) + ' ' + (y - dy * v) + 'h' + w * e + 'l' + dx * e + ' ' + (-dy * e) + 'h' + (-w * e) + 'z', c[(i * 5 + 2) % 6]); } return s + ln(grid(3), '#26303c', 2); },
        ice: function () { return ln('M' + (x + w * .2) + ' ' + (y + h * .6) + 'V' + (y + h * .2) + 'h' + w * .3, '#fff', 4); },
        brick: function () { return dot([[x + w * .22, y + h / 2], [x + w * .5, y + h / 2], [x + w * .78, y + h / 2]], h * .17, '#7c3a26'); }
      }[o.art];
      return pa('M' + x + ' ' + y + 'H' + X + 'V' + Y + 'H' + x + 'z', o.c) + pa('M' + x + ' ' + y + 'l' + dx + ' ' + (-dy) + 'h' + w + 'l' + (-dx) + ' ' + dy + 'z', o.c) + pa('M' + X + ' ' + y + 'l' + dx + ' ' + (-dy) + 'v' + h + 'L' + X + ' ' + Y + 'z', o.c) + (a ? a() : '') +
        top(0, 1, '#fff" fill-opacity=".28') + side(0, 1, '#000" fill-opacity=".2') + pa('M' + x + ' ' + y + 'H' + X + 'V' + Y + 'H' + x + 'zl' + dx + ' ' + (-dy) + 'h' + w + 'v' + h + 'L' + X + ' ' + Y + 'M' + X + ' ' + y + 'l' + dx + ' ' + (-dy), 'none', LN);
    },
    cone: function (o) {
      var w = o.size[0] / 2, h = o.size[1], r = w * .28, up = o.up !== false, b = up ? 50 + h / 2 - r : 50 - h / 2 + r + 6, t = up ? b - h + r : b + h - r, x = 50 - w, X = 50 + w, cl = 'M' + x + ' ' + b + 'L50 ' + t + ' ' + X + ' ' + b + 'A' + w + ' ' + r + ' 0 0 1 ' + x + ' ' + b + 'z';
      function ring(p, q) { var a = w * p, c = w * q, y1 = t + (b - t) * p, y2 = t + (b - t) * q; return pa('M' + (50 - a) + ' ' + y1 + 'A' + a + ' ' + r * p + ' 0 0 0 ' + (50 + a) + ' ' + y1 + 'L' + (50 + c) + ' ' + y2 + 'A' + c + ' ' + r * q + ' 0 0 1 ' + (50 - c) + ' ' + y2 + 'z', o.c2); }
      var a = {
        icecream: function () { return ln('M36 48L56 74M50 48L62 62M62 48L42 72M48 48L38 60', '#a86a28', 1.8); },
        traffic: function () { return ring(.3, .48) + ring(.68, .84); },
        party: function () { return dot([[46, 48, 4, '#ffd75e'], [57, 60, 4.5, '#fff'], [40, 68, 4.5, '#6fd0f0'], [60, 78, 4, '#ffd75e'], [47, 80, 4, '#fff']], 4, '#fff'); },
        tree: function () { return ln('M44 44Q52 50 58 46M38 60Q52 70 64 60M32 76Q52 90 70 74', '#ffd75e', 2.6) + dot([[50, 56, 3.6, '#e8464b'], [42, 72, 3.6, '#6fb8ff'], [60, 72, 3.6, '#e8464b'], [50, 84, 3.6, '#ffd75e']], 3, '#fff'); },
        popcorn: function () { return ln('M38 46L47 76M50 48V88M62 46L53 76', o.c2, 5); },
        snack: function () { return ln('M44 44Q50 48 57 43M38 60Q50 68 62 58M33 74Q50 84 66 72', '#fff" stroke-opacity=".5', 2.2); }
      }[o.art], z = {
        icecream: function () { return '<circle cx="50" cy="' + (b - 8) + '" r="' + (w + 1) + '" fill="' + o.c2 + '"' + LN + '/>' + pa('M' + (x + 1) + ' ' + (b - 2) + 'q6 9 12 2 6 9 12 1 6 9 12 0 6 5 9 -3z', o.c2) + dot([[42, b - 18, 1.8, '#e8464b'], [56, b - 22, 1.8, '#3c82d9'], [62, b - 10, 1.8, '#f6cb4f'], [46, b - 8, 1.8, '#3fae68']], 2, '#fff'); },
        popcorn: function () { return dot([[36, b - 4], [50, b - 8], [64, b - 4], [43, b - 14], [57, b - 14], [50, b + 1]], 8.5, '#fff4c9').replace(/\/>/g, LN + '/>'); },
        party: function () { return dot([[50, t]], 7, '#ffd75e').replace('/>', LN + '/>'); },
        tree: function () { return pa('M50 ' + (t - 9) + 'l3.500 7 7.500 1 -5.500 5 1.500 7.500 -7 -3.700 -7 3.700 1.500 -7.500 -5.500 -5 7.500 -1z', '#ffd75e', LN); }
      }[o.art];
      return (o.art === 'traffic' ? pa('M' + (x - 8) + ' ' + (b + 1) + 'L50 ' + (b + r + 6) + ' ' + (X + 8) + ' ' + (b + 1) + ' 50 ' + (b - r - 4) + 'z', '#d9571c', LN) : '') + pa(cl, o.c) + (a ? a() : '') + pa('M50 ' + t + 'L' + X + ' ' + b + 'A' + w + ' ' + r + ' 0 0 1 ' + (50 + w * .3) + ' ' + (b + r * .95) + 'z', BLK) + pa(cl, 'none', LN) + (up ? '' : el(50, b, w, r, o.c, LN)) + (z ? z() : '');
    },
    pyramid: function (o) {
      var w = o.size[0], h = o.size[1], x = 50 - w / 2, X = 50 + w / 2, t = 50 - h / 2, b = 50 + h / 2, m = 50 + w * .14, d = h * .2;
      var a = {
        egypt: function () { var s = '', i, k; for (i = 1; i < 6; i++) { k = i / 6; s += 'M' + (50 + (x - 50) * k) + ' ' + (t + (b - d - t) * k) + 'L' + (50 + (m - 50) * k) + ' ' + (t + (b - t) * k) + ' ' + (50 + (X - 50) * k) + ' ' + (t + (b - d - t) * k); } return ln(s, '#8f6a2a" stroke-opacity=".6', 1.4); },
        tent: function () { return pa('M' + (50 + (m - 50) * .35 - 4) + ' ' + (t + h * .42) + 'L' + (x + (m - x) * .4) + ' ' + (b - d * .6) + ' ' + (x + (m - x) * .75) + ' ' + (b - d * .25) + 'z', o.c2); },
        roof: function () { var s = '', i, k; for (i = 1; i < 5; i++) { k = i / 5; s += 'M' + (50 + (x - 50) * k) + ' ' + (t + (b - d - t) * k) + 'L' + (50 + (m - 50) * k) + ' ' + (t + (b - t) * k) + ' ' + (50 + (X - 50) * k) + ' ' + (t + (b - d - t) * k); } return ln(s, '#fff" stroke-opacity=".6', 2); }
      }[o.art];
      return pa('M50 ' + t + 'L' + x + ' ' + (b - d) + ' ' + m + ' ' + b + 'z', o.c) + pa('M50 ' + t + 'L' + m + ' ' + b + ' ' + X + ' ' + (b - d) + 'z', o.c) + (a ? a() : '') + pa('M50 ' + t + 'L' + m + ' ' + b + ' ' + X + ' ' + (b - d) + 'z', '#000" fill-opacity=".2') + pa('M50 ' + t + 'L' + x + ' ' + (b - d) + ' ' + m + ' ' + b + 'zM50 ' + t + 'L' + X + ' ' + (b - d) + ' ' + m + ' ' + b, 'none', LN);
    }
  };
  var PLAIN = { ball: {}, can: { size: [52, 70] }, box: { size: [50, 44, 34] }, cone: { size: [60, 78] }, pyramid: { size: [78, 72] } };
  function pic(shape, o) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + ART[shape](o) + '</svg>'; }
  function mark(id) { var o = { c: 'var(--sel)' }, k; for (k in PLAIN[id]) o[k] = PLAIN[id][k]; return pic(id, o); }

  function shape(R, id) { return R.cfg.shapes.filter(function (s) { return s.id === id; })[0]; }
  function make(R) {
    var L = R.L, l = R.cfg.items.filter(function (x) { return L.bins.indexOf(x.shape) >= 0; }), clue = L.label === 'mix' ? Math.random() < .5 : L.label === 'clue';
    var w = Rnd.draw(function () { // ทรงเดียวกันไม่เกินครึ่งหนึ่งของข้อ
      var p = Rnd.mix(l).slice(0, L.wave), n = {}; p.forEach(function (x) { n[x.shape] = (n[x.shape] || 0) + 1; });
      return Object.keys(n).every(function (k) { return n[k] <= Math.ceil(L.wave / 2); }) && p;
    }, 'solid ' + L.desc);
    return { key: w.map(function (x) { return x.name; }).join(), items: w, at: 0, y: 0, x: Rnd.n(10, 90), clue: clue, bins: (L.shuffle ? Rnd.mix(L.bins) : L.bins).map(function (id) { return { s: shape(R, id), got: [] }; }) };
  }
  function put(i, R) { // ของชิ้นนี้ลงกล่องที่ i
    var q = R.q, it = q.items[q.at], b = q.bins[i], s = shape(R, it.shape);
    if (R.lock || !b) return;
    if (b.s.id !== it.shape) { q.y = 0; return R.wrong('ยังไม่ใช่ ' + it.name + (!R.tries === !q.clue ? s.why : 'เป็น' + s.name)); }
    b.got.push(it); q.at++; q.y = 0; q.x = Rnd.n(10, 90);
    var ok = it.name + ' เป็น' + s.name;
    if (q.at < q.items.length) return R.step(ok);
    R.right(ok, 1500);
  }
  function land(R) { // ถึงพื้นแล้วยังไม่ได้เก็บ
    var q = R.q; q.y = 0; q.x = Rnd.n(10, 90);
    if (R.L.drop) R.wrong('ตกพื้นแล้ว ลองอีกที'); else place(R);
  }
  function place(R) {
    var e = document.getElementById('sot'); if (!e) return;
    var k = e.parentNode; e.style.left = (k.clientWidth - e.offsetWidth) * R.q.x / 100 + 'px'; e.style.top = (k.clientHeight - e.offsetHeight) * R.q.y + 'px';
  }
  var run = 0, hold = false;
  function fall(R) {
    var me = ++run, was = 0; hold = false;
    (function tick(t) {
      if (me !== run || !document.getElementById('sot') || R.lock) return;
      if (was && !hold) { R.q.y += Math.min(100, t - was) / 1000 / R.L.fall; if (R.q.y >= 1) { land(R); if (me !== run) return; } else place(R); }
      was = t; requestAnimationFrame(tick);
    })(0);
  }
  function drag(R) { // ลากไปที่กล่อง หรือปัดไปทางกล่อง
    var e = document.getElementById('sot'), p = null; if (!e) return;
    e.addEventListener('pointerdown', function (v) { if (R.lock) return; v.preventDefault(); p = { x: v.clientX, y: v.clientY }; hold = true; e.classList.add('so-h'); try { e.setPointerCapture(v.pointerId); } catch (x) { /* */ } });
    e.addEventListener('pointermove', function (v) { if (p) e.style.transform = 'translate(' + (v.clientX - p.x) + 'px,' + (v.clientY - p.y) + 'px) scale(1.080)'; });
    function off(v) {
      if (!p) return;
      var dx = v.clientX - p.x, dy = v.clientY - p.y, x0 = p.x, y0 = p.y; p = null; hold = false; e.classList.remove('so-h'); e.style.transform = '';
      if (v.type === 'pointercancel' || dy < 24 || dy < Math.abs(dx) * .2) return;
      var l = [].map.call(document.querySelectorAll('.so-bins button'), function (b) { return b.getBoundingClientRect(); }), by = l[0].top + l[0].height / 2, x = v.clientY >= l[0].top ? v.clientX : x0 + dx * Math.max(1, (by - y0) / dy), i, best = 0;
      for (i = 1; i < l.length; i++) if (Math.abs(x - l[i].left - l[i].width / 2) < Math.abs(x - l[best].left - l[best].width / 2)) best = i;
      put(best, R);
    }
    e.addEventListener('pointerup', off); e.addEventListener('pointercancel', off);
  }
  window.Games = window.Games || {};
  window.Games.solid = window.RoundGame({
    title: 'นักสำรวจรูปทรง', en: 'Shape Explorer', done: 'เก็บของครบแล้ว',
    how: 'ของหล่นลงมา ปัดลงกล่อง หรือแตะกล่องที่เป็นทรงเดียวกัน',
    make: make, act: function (a, R) { put(Number(a.slice(1)), R); }, btn: function () { return ''; },
    bad: function (q, R) {
      if (q.items.length !== R.L.wave) return 'ของไม่พอหนึ่งข้อ';
      if (q.bins.some(function (b) { return !b.s || !ART[b.s.id]; })) return 'กล่องไม่มีทรงนี้';
      var m = R.L.bins.filter(function (id) { return !R.cfg.items.some(function (x) { return x.shape === id; }); })[0]; if (m) return 'ไม่มีของทรง ' + m;
      return R.cfg.items.some(function (x) { return !ART[x.shape] || (x.shape !== 'ball' && !x.size) || !/^#[0-9a-f]{6}$/i.test(x.c); }) ? 'ของบางชิ้นไม่มีทรง ขนาด หรือสี' : '';
    },
    ask: function (q) { return '<b>' + q.items[Math.min(q.at, q.items.length - 1)].name + '</b> ลงกล่องไหน'; },
    more: function (q) { return q.bins.map(function (b) { return q.clue ? b.s.clue : b.s.name; }); },
    view: function (q, R) {
      var it = q.items[q.at];
      return '<div class="so-sky"><span class="so-n">ชิ้นที่ <b>' + Math.min(q.at + 1, q.items.length) + '</b> จาก ' + q.items.length + '</span>' + (it ? '<div id="sot" class="so-it" role="img" aria-label="' + it.name + '">' + pic(it.shape, it) + '</div>' : '') + '</div>' +
        '<div class="so-bins" style="--n:' + q.bins.length + '">' + q.bins.map(function (b, i) {
          return '<button type="button" data-ra="b' + i + '"' + (R.lock ? ' disabled' : '') + '><span class="so-got">' + (b.got.map(function (x) { return pic(x.shape, x); }).join('') || (R.L.icon && !q.clue ? '' : '<i class="so-e">ยังว่าง</i>')) + '</span>' + (R.L.icon && !q.clue ? '<span class="so-ic">' + mark(b.s.id) + '</span>' : '') + '<b>' + (q.clue ? b.s.clue : b.s.name.replace('มุมฉาก', '<wbr>มุมฉาก')) + '</b></button>';
        }).join('') + '</div>';
    },
    bind: function (app, R) { place(R); if (!R.lock) { fall(R); drag(R); } }
  });
  window.Games.solid.pic = pic; window.Games.solid.land = land;
})();
