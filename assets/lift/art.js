/* ภาพทั้งหมดวาดด้วยโค้ด: ผีโหมดเด็ก 8 ตัว (ผีโหมดเต็มอยู่ใน horror.js), ทางเดิน, โถงลิฟต์, ในลิฟต์ */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  function mix(a, b, t) { t = Math.max(0, Math.min(1, t)); return 'rgb(' + (a[0] + (b[0] - a[0]) * t | 0) + ',' + (a[1] + (b[1] - a[1]) * t | 0) + ',' + (a[2] + (b[2] - a[2]) * t | 0) + ')'; }
  function quad(c, p, f) { c.fillStyle = f; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.lineTo(p[4], p[5]); c.lineTo(p[6], p[7]); c.closePath(); c.fill(); }
  function oval(c, x, y, a, b, f, r) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, TAU); c.fill(); }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function line(c, pts, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); }

  /* ---------- ผี ---------- กรอบ 400 x 640 หัวอยู่แถว (200,170) */
  var LOOK = {
    chaser: { hair: 'none', eyes: 'hollow', mouth: 'scream', kid: [238, 240, 232] },
    blind:  { hair: 'thin', eyes: 'sewn', mouth: 'small', kid: [214, 226, 240] },
    behind: { hair: 'long', eyes: 'wide', mouth: 'grin', kid: [232, 210, 238], tilt: .3 },
    climb:  { hair: 'long', eyes: 'hollow', mouth: 'scream', kid: [200, 232, 208] },
    child:  { hair: 'bob', eyes: 'wide', mouth: 'grin', kid: [250, 222, 200], small: 1 },
    crowd:  { hair: 'none', eyes: 'wide', mouth: 'grin', kid: [246, 238, 190] },
    corner: { hair: 'long', eyes: 'hollow', mouth: 'scream', kid: [208, 216, 246] },
    mirror: { hair: 'long', eyes: 'wide', mouth: 'small', kid: [190, 236, 236] },
    duel:   { hair: 'bob', eyes: 'hollow', mouth: 'grin', kid: [248, 206, 222] },
    seek:   { hair: 'none', eyes: 'wide', mouth: 'small', kid: [214, 232, 188] },
    me:     { hair: 'none', eyes: 'wide', mouth: 'small', kid: [222, 238, 255] }
  };

  function kidGhost(c, k, back) {
    var L = LOOK[k], T = L.kid, D = [70, 84, 120], i, g;
    oval(c, 200, 622, 112, 14, 'rgba(0,0,0,.22)');
    // แขน
    var long = k === 'climb';
    [[-1, 96], [1, 304]].forEach(function (a) { var s = a[0], x = a[1]; line(c, [x, 330, x + s * 40, long ? 260 : 368, x + s * (long ? 34 : 50), long ? 170 : 336], 34, mix(T, D, .18)); line(c, [x, 330, x + s * 40, long ? 260 : 368, x + s * (long ? 34 : 50), long ? 170 : 336], 26, mix(T, D, .04)); });
    // ตัวผ้าคลุม
    g = c.createLinearGradient(80, 60, 330, 620); g.addColorStop(0, mix(T, [255, 255, 255], .5)); g.addColorStop(.5, mix(T, D, .05)); g.addColorStop(1, mix(T, D, .42));
    c.fillStyle = g; c.beginPath(); c.moveTo(200, 58); c.bezierCurveTo(312, 58, 316, 190, 318, 330); c.lineTo(330, 590);
    for (i = 0; i < 5; i++) { var x0 = 330 - i * 52; c.quadraticCurveTo(x0 - 13, 634, x0 - 26, 600); c.quadraticCurveTo(x0 - 39, 566, x0 - 52, 592); }
    c.lineTo(82, 330); c.bezierCurveTo(84, 190, 88, 58, 200, 58); c.fill();
    if (back) { if (L.hair === 'long') hairKid(c, true); return; }
    if (L.hair === 'long') hairKid(c, false);
    if (L.hair === 'bob') { c.fillStyle = '#3a2a2c'; c.beginPath(); c.moveTo(94, 178); c.bezierCurveTo(90, 40, 310, 40, 306, 178); c.bezierCurveTo(280, 124, 250, 118, 200, 122); c.bezierCurveTo(150, 118, 120, 124, 94, 178); c.fill(); quad(c, [250, 62, 292, 44, 298, 92, 262, 86], '#d8483c'); quad(c, [250, 72, 216, 44, 212, 88, 244, 88], '#d8483c'); oval(c, 250, 74, 10, 11, '#b2352c'); }
    // ตา
    if (L.eyes === 'sewn') { c.save(); c.translate(200, 178); c.rotate(-.05); c.fillStyle = '#c2473c'; c.fillRect(-112, -26, 226, 52); c.fillStyle = '#d9685a'; c.fillRect(-112, -26, 226, 9); line(c, [104, 0, 146, 26, 132, 58], 15, '#c2473c'); line(c, [104, -4, 152, 0], 13, '#a83a31'); c.restore(); }
    else [[156, 1], [244, -1]].forEach(function (e) { var r = L.eyes === 'wide' ? 33 : 28; oval(c, e[0], 180, r, r * 1.24, '#20222c'); oval(c, e[0] + 9, 166, r * .32, r * .36, '#fff'); oval(c, e[0] - 8, 194, r * .16, r * .18, 'rgba(255,255,255,.7)'); });
    oval(c, 122, 232, 19, 12, 'rgba(232,110,110,.42)'); oval(c, 278, 232, 19, 12, 'rgba(232,110,110,.42)');
    // ปาก
    if (L.mouth === 'small') oval(c, 200, 248, 15, 18, '#30242e');
    else { c.fillStyle = '#30242e'; c.beginPath(); c.moveTo(146, 236); c.quadraticCurveTo(200, 252, 254, 236); c.bezierCurveTo(250, 316, 150, 316, 146, 236); c.fill(); c.save(); c.clip(); oval(c, 200, 300, 34, 26, '#e2736f'); c.restore(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(164, 241); c.lineTo(174, 262); c.lineTo(184, 245); c.moveTo(216, 245); c.lineTo(226, 262); c.lineTo(236, 241); c.fill(); }
  }
  function hairKid(c, back) {
    c.fillStyle = '#33324a'; c.beginPath();
    if (back) { c.moveTo(200, 46); c.bezierCurveTo(330, 46, 326, 260, 322, 452); for (var i = 0; i < 6; i++) c.quadraticCurveTo(312 - i * 41, 490, 281 - i * 41, 450); c.bezierCurveTo(74, 260, 70, 46, 200, 46); c.fill(); return; }
    c.moveTo(200, 46); c.bezierCurveTo(330, 46, 330, 230, 326, 400); c.quadraticCurveTo(306, 424, 292, 392); c.bezierCurveTo(306, 240, 286, 130, 200, 112); c.bezierCurveTo(114, 130, 94, 240, 108, 392); c.quadraticCurveTo(94, 424, 74, 400); c.bezierCurveTo(70, 230, 70, 46, 200, 46); c.fill();
  }

  var cache = {};
  function sprite(k, mode, back) {
    var id = k + mode + (back ? 'b' : ''), S = 1.6; if (cache[id]) return cache[id];
    if (mode !== 'kid') { var hv = window.LiftGame.horror(k, back); hv.S = S; return (cache[id] = hv); }
    var v = document.createElement('canvas'); v.width = 400 * S; v.height = 640 * S; var c = v.getContext('2d'); c.scale(S, S);
    if (LOOK[k].small) { c.translate(200, 640); c.scale(.86, .86); c.translate(-200, -640); }
    kidGhost(c, k, back); v.S = S; return (cache[id] = v);
  }
  // วาดผีโดยให้เท้าอยู่ที่ (x,y) สูง h
  function ghost(c, k, mode, x, y, h, o) {
    o = o || {}; var s = sprite(k, mode, o.back), w = h * 400 / 640; c.save(); c.globalAlpha = o.a == null ? 1 : o.a; c.translate(x, y); if (o.r) c.rotate(o.r); if (o.flip) c.scale(-1, 1); c.drawImage(s, -w / 2, -h, w, h); c.restore();
  }
  // เฉพาะหน้า ใช้ตอนโผล่ใส่จอหรือส่องช่องประตู ศูนย์กลางหน้าอยู่ที่ (x,y) สูง h
  function face(c, k, mode, x, y, h, o) {
    o = o || {}; var s = sprite(k, mode), q = h / 270, lean = mode === 'full' && k === 'behind', fx = lean ? 252 : 200, fy = lean ? 182 : LOOK[k].small ? 253 : 179;
    c.save(); c.globalAlpha = o.a == null ? 1 : o.a; c.translate(x, y); c.rotate(o.r || 0); c.drawImage(s, -fx * q, -fy * q, 400 * q, 640 * q); c.restore();
  }

  /* ---------- สีของตึก ---------- */
  var PAL = {
    kid:  { up: [178, 196, 168], low: [34, 108, 98], rail: [206, 164, 92], fa: [168, 132, 96], fb: [118, 84, 66], ceil: [96, 112, 104], dark: [10, 22, 26], door: [122, 72, 48], lift: [150, 44, 40], lamp: '255,232,170' },
    full: { up: [132, 138, 112], low: [22, 58, 52], rail: [118, 94, 58], fa: [98, 82, 62], fb: [54, 42, 36], ceil: [52, 56, 50], dark: [3, 6, 6], door: [62, 38, 28], lift: [98, 24, 22], lamp: '206,214,160' }
  };
  // สีของแต่ละชั้น: tint ย้อมผนัง, ev = เหตุการณ์พิเศษ
  var TINT = { plain: null, blue: [40, 84, 158], rose: [164, 58, 84], gold: [176, 122, 36], violet: [106, 66, 156] };
  function blend(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function paint(mode, tint, ev) {
    var P = {}, S = PAL[mode], T = TINT[tint], k; for (k in S) P[k] = S[k];
    if (T) { P.up = blend(S.up, T, .24); P.low = blend(S.low, T, .62); P.fa = blend(S.fa, T, .16); P.fb = blend(S.fb, T, .2); }
    if (ev === 'red') { ['up', 'low', 'fa', 'fb', 'ceil', 'rail'].forEach(function (n) { P[n] = blend(P[n], [170, 22, 16], mode === 'kid' ? .4 : .5); }); P.lamp = '255,92,62'; }
    if (ev === 'fog') P.dark = mode === 'kid' ? [150, 172, 174] : [62, 72, 72];
    return P;
  }
  var YC = -1.25, YF = 1.15; // เพดาน พื้น เทียบระดับสายตา

  function cam(W, H) { var f = Math.max(H * .38, W * .4); return { f: f, x: W / 2, y: H * .42, W: W, H: H, stop: Math.max(2 * f / W, f * 1.25 / (H * .42)) }; }

  // ทางเดิน: dist = เดินมาแล้วกี่หน่วย, len = ยาวเท่าไร, objs = ของขวางทาง
  function corridor(c, W, H, o) {
    // pal = สีของชั้นนี้, view = มองเห็นไกลกี่หน่วย, off = ตั้งแต่ช่วงนี้ไปไฟดับหมด, lamps 0 = ไม่มีไฟเพดาน, doors = ประตูห้องเปิดหมด
    var P = o.pal || PAL[o.mode], K = cam(W, H), D = P.dark, V = o.view || 16, sd = o.seed || 0, cx = K.x + (o.shx || 0), cy = K.y + (o.shy || 0), f = K.f, X = o.camX || 0, FAR = 17;
    c.fillStyle = mix(D, D, 0); c.fillRect(0, 0, W, H);
    var zEnd = o.len - o.dist, first = Math.floor(o.dist), i, near = .16;
    function px(x, z) { return cx + (x - X) * f / z; } function py(y, z) { return cy + y * f / z; }
    function lit(i) { var m = ((i % 5) + 5) % 5, l = [1, .74, .46, .46, .74][m]; if (o.off != null && i >= o.off) return .02; if (o.lamps === 0) return .85; var bad = ((i / 5 | 0) * 7 + 3 + sd) % (o.mode === 'kid' ? 6 : 3) === 0; if (bad) l *= .34 + .2 * Math.sin(o.t * 5 + i); return l; }
    if (zEnd < FAR + 1) endWall(c, o, P, px, py, zEnd, f, lit(Math.floor(o.len)));
    for (i = first + FAR; i >= first; i--) {
      var a = Math.max(near, i - o.dist), b = Math.min(i + 1 - o.dist, zEnd); if (a >= zEnd || b <= near) continue;
      var L = lit(i), s = 1 - L * Math.pow(1 - Math.min(1, a / V), 1.7) * (o.light == null ? 1 : o.light);
      var xl = px(-1, a), xL = px(-1, b), xr = px(1, a), xR = px(1, b), m = .12;
      quad(c, [xl, py(YC, a), xr, py(YC, a), xR, py(YC, b), xL, py(YC, b)], mix(P.ceil, D, s));
      // พื้นกระเบื้องตาหมากรุก
      for (var q = 0; q < 4; q++) quad(c, [px(-1 + q * .5, a), py(YF, a), px(-.5 + q * .5, a), py(YF, a), px(-.5 + q * .5, b), py(YF, b), px(-1 + q * .5, b), py(YF, b)], mix((q + i) & 1 ? P.fa : P.fb, D, s));
      [[xl, xL], [xr, xR]].forEach(function (w, side) {
        var e = side ? .06 : 0;
        quad(c, [w[0], py(YC, a), w[1], py(YC, b), w[1], py(m, b), w[0], py(m, a)], mix(P.up, D, s + e));
        quad(c, [w[0], py(m, a), w[1], py(m, b), w[1], py(YF, b), w[0], py(YF, a)], mix(P.low, D, s + e));
        quad(c, [w[0], py(m, a), w[1], py(m, b), w[1], py(m + .05, b), w[0], py(m + .05, a)], mix(P.rail, D, s + e));
        quad(c, [w[0], py(YF - .1, a), w[1], py(YF - .1, b), w[1], py(YF, b), w[0], py(YF, a)], mix(P.fb, D, s * .8 + .25));
        if ((i + side * 2) % 4 === 0) { // ประตูห้อง
          var za = a + (b - a) * .1, zb = a + (b - a) * .92, sx = side ? .985 : -.985, dc = mix(P.door, D, s + e), who = o.peek && o.peek.i === i && o.peek.side === side, open = who || o.doors; if (o.doors && (i * 3 + side * 5 + sd) % 11 === 0) who = true;
          quad(c, [px(sx, za), py(-.62, za), px(sx, zb), py(-.62, zb), px(sx, zb), py(YF, zb), px(sx, za), py(YF, za)], mix(P.rail, D, s + .25));
          za += .06; zb -= .06; if (zb > za) { quad(c, [px(sx, za), py(-.55, za), px(sx, zb), py(-.55, zb), px(sx, zb), py(YF, zb), px(sx, za), py(YF, za)], open ? mix([4, 8, 8], D, o.view ? Math.min(.8, a / V) : 0) : dc);
            if (open) { if (who) ghost(c, 'corner', o.mode, px(sx * .97, (za + zb) / 2), py(YF, (za + zb) / 2), 1.6 * f / ((za + zb) / 2), { a: .95 }); }
            else { var zk = za + (zb - za) * (side ? .2 : .8); oval(c, px(sx, zk), py(.36, zk), 3.2 / zk * f / 300 + .5, 5 / zk * f / 300 + .5, mix(P.rail, D, s)); } }
        }
      });
      if (i % 5 === 0) { // ไฟเพดาน
        var z2 = Math.max(near, a), z3 = Math.min(b, zEnd); quad(c, [px(-.24, z2), py(YC + .02, z2), px(.24, z2), py(YC + .02, z2), px(.24, z3), py(YC + .02, z3), px(-.24, z3), py(YC + .02, z3)], 'rgba(' + P.lamp + ',' + (o.lamps === 0 || L < .05 ? .05 : (.25 + L * .7) * (o.view ? Math.max(0, 1 - a / V) : 1)) + ')');
        if (o.lamps === 0) L = 0; if (o.view) L *= Math.max(0, 1 - a / V); var r = .9 * f / Math.max(.6, a), g = c.createRadialGradient(px(0, a), py(YC, a), 0, px(0, a), py(YC, a), r); g.addColorStop(0, 'rgba(' + P.lamp + ',' + .3 * L + ')'); g.addColorStop(1, 'rgba(' + P.lamp + ',0)'); c.fillStyle = g; c.fillRect(px(0, a) - r, py(YC, a) - r, r * 2, r * 2);
      }
      (o.objs || []).forEach(function (ob) { if (Math.floor(ob.d) !== i) return; var z = ob.d - o.dist; if (z < .22) return; ob.lanes.forEach(function (ln, j) { thing(c, ob.kind[j], px(ln * .62, z), py(YF, z), f / z, Math.min(.92, z / (o.view ? V * 1.15 : FAR + 2)), D); }); });
    }
  }

  function thing(c, k, x, y, u, fog, D) { // u = พิกเซลต่อหน่วย
    c.save(); c.translate(x, y); c.scale(u, u); oval(c, 0, 0, .3, .05, 'rgba(0,0,0,.45)');
    function m(a) { return mix(a, D, fog); }
    if (k === 0) { quad(c, [-.24, 0, .1, 0, .1, -.4, -.24, -.4], m([164, 118, 70])); quad(c, [.1, 0, .25, -.05, .25, -.42, .1, -.4], m([112, 76, 44])); quad(c, [-.24, -.4, .1, -.4, .25, -.42, -.08, -.47], m([196, 150, 96])); quad(c, [-.11, 0, -.04, 0, -.04, -.4, -.11, -.4], m([206, 176, 120])); }
    else if (k === 1) { quad(c, [-.02, 0, .24, 0, .08, -.62, -.02, -.62], m([176, 126, 12])); quad(c, [-.24, 0, .16, 0, .05, -.64, -.12, -.64], m([240, 188, 32])); quad(c, [-.1, -.12, .04, -.12, 0, -.4, -.07, -.4], m([50, 40, 20])); }
    else if (k === 2) { line(c, [.05, -.2, .2, -1], .035, m([150, 116, 76])); quad(c, [-.2, -.34, .2, -.34, .14, 0, -.14, 0], m([196, 60, 50])); oval(c, 0, -.34, .2, .055, m([110, 26, 24])); oval(c, 0, -.33, .16, .04, m([60, 90, 92])); c.strokeStyle = m([200, 200, 200]); c.lineWidth = .018; c.beginPath(); c.arc(0, -.34, .2, Math.PI, 0); c.stroke(); }
    else if (k === 4) { var b1 = m([150, 100, 62]), b2 = m([206, 164, 118]); oval(c, -.13, -.07, .1, .07, b1); oval(c, .13, -.07, .1, .07, b1); oval(c, 0, -.2, .18, .2, b1); oval(c, 0, -.19, .11, .13, b2); oval(c, -.12, -.6, .06, .06, b1); oval(c, .12, -.6, .06, .06, b1); oval(c, 0, -.47, .16, .15, b1); oval(c, 0, -.43, .07, .055, b2); oval(c, -.06, -.5, .02, .024, m([20, 16, 14])); oval(c, .06, -.5, .02, .024, m([20, 16, 14])); oval(c, 0, -.45, .02, .016, m([20, 16, 14])); line(c, [-.16, -.3, -.23, -.16], .09, b1); line(c, [.16, -.3, .23, -.16], .09, b1); }
    else if (k === 5) { [[-.2, -.72], [-.08, -.9], [.08, -.86], [.2, -.7], [0, -.76]].forEach(function (q) { line(c, [0, -.3, q[0] * .5, -.55, q[0], q[1]], .06, m([64, 120, 70])); }); quad(c, [-.18, -.34, .18, -.34, .13, 0, -.13, 0], m([186, 98, 60])); quad(c, [-.2, -.38, .2, -.38, .2, -.31, -.2, -.31], m([210, 122, 78])); }
    else if (k === 6) { line(c, [-.07, -.44, -.07, -.52, .07, -.52, .07, -.44], .035, m([70, 60, 50])); quad(c, [-.26, 0, .26, 0, .26, -.44, -.26, -.44], m([74, 104, 140])); quad(c, [-.26, -.18, .26, -.18, .26, -.22, -.26, -.22], m([44, 66, 94])); [-.16, .16].forEach(function (x) { quad(c, [x - .03, 0, x + .03, 0, x + .03, -.44, x - .03, -.44], m([196, 158, 92])); }); }
    else { var w = m([120, 78, 46]), w2 = m([84, 52, 32]); line(c, [-.17, 0, -.17, -.42], .045, w2); line(c, [.17, 0, .17, -.42], .045, w2); line(c, [-.12, -.08, -.12, -.9], .045, w); line(c, [.12, -.08, .12, -.9], .045, w); quad(c, [-.21, -.36, .21, -.36, .15, -.46, -.15, -.46], w); quad(c, [-.14, -.88, .14, -.88, .14, -.7, -.14, -.7], w); }
    c.restore();
  }

  /* ผนังสุดทาง: ลิฟต์ 3 ตัว หรือประตูทางออก */
  var LIFTX = [-.63, 0, .63], LW = .26, LT = -.36;
  function endWall(c, o, P, px, py, z, f, L) {
    z = Math.max(.12, z); var D = P.dark, u = f / z, s = 1 - (.45 + L * .5) * Math.pow(1 - Math.min(1, z / 17), 1.2) * (o.light == null ? 1 : o.light), m = .12;
    function R(x0, y0, x1, y1, col) { c.fillStyle = col; c.fillRect(px(x0, z), py(y0, z), (x1 - x0) * u + .5, (y1 - y0) * u + .5); }
    R(-1, YC, 1, m, mix(P.up, D, s)); R(-1, m, 1, YF, mix(P.low, D, s)); R(-1, m, 1, m + .05, mix(P.rail, D, s));
    if (o.mode === 'full') window.LiftGame.dirt(c, px(-1, z), py(YC, z), 2 * u, (YF - YC) * u, .85);
    if (o.end === 'exit') {
      var g = c.createLinearGradient(0, py(-.6, z), 0, py(YF, z)); g.addColorStop(0, mix([246, 176, 120], D, s * .5)); g.addColorStop(1, mix([255, 226, 170], D, s * .4));
      R(-.66, -.68, .66, YF, mix(P.rail, D, s)); R(-.6, -.6, .6, YF, g); oval(c, px(0, z), py(.25, z), .2 * u, .2 * u, 'rgba(255,248,220,.95)');
      quad(c, [px(-.6, z), py(.62, z), px(-.1, z), py(.5, z), px(.6, z), py(.66, z), px(.6, z), py(YF, z)], mix([92, 116, 84], D, s * .6)); quad(c, [px(-.6, z), py(.62, z), px(.6, z), py(.66, z), px(.6, z), py(YF, z), px(-.6, z), py(YF, z)], mix([92, 116, 84], D, s * .6));
      R(-.03, -.6, .03, YF, mix(P.rail, D, s)); R(-.16, .3, -.09, .62, mix(P.rail, D, s)); R(.09, .3, .16, .62, mix(P.rail, D, s)); R(-.34, -.94, .34, -.74, '#14633f');
      c.fillStyle = '#f3fff5'; c.font = '600 ' + .13 * u + 'px "Chakra Petch",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ทางออก', px(0, z), py(-.83, z)); return;
    }
    LIFTX.forEach(function (x, i) {
      var op = o.open ? o.open[i] : 0, a = x - LW, b = x + LW;
      R(a - .045, LT - .05, b + .045, YF, mix(P.rail, D, s)); // กรอบทองเหลือง
      c.save(); c.beginPath(); c.rect(px(a, z), py(LT, z), LW * 2 * u, (YF - LT) * u); c.clip();
      if (op > 0) { // เปิดยังไม่ถึงครึ่ง ข้างในมืดสนิทเหมือนกันทุกตัว
        var hn = o.hint, rv = hn == null ? 1 : hn >= 1 ? 0 : Math.max(0, Math.min(1, (op - hn) / .1)); R(a, LT, b, YF, '#010202'); c.globalAlpha = rv;
        if (o.empty && o.empty[i]) { // ปล่องเปล่า ไม่มีพื้น
          var fl = .5 + .5 * Math.sin(o.t * 6) * Math.sin(o.t * 2.3); R(a, LT, b, YF, '#010202');
          for (var r = 0; r < 6; r++) R(a, LT + .12 + r * .26, b, LT + .15 + r * .26, 'rgba(70,84,80,' + (.42 - r * .06) + ')');
          line(c, [px(x + .03 * Math.sin(o.t * 1.4), z), py(LT, z), px(x + .05 * Math.sin(o.t * 1.4), z), py(YF - .2, z)], .02 * u, 'rgba(110,112,100,.8)');
          R(a, LT, b, LT + .1, 'rgba(' + P.lamp + ',' + (.1 + .5 * fl) + ')');
        } else { // ห้องลิฟต์จริง มีพื้น แต่มืด มองไม่ออกว่ามีอะไร
          R(a, LT, b, YF, mix([112, 82, 52], D, .62)); R(a + .07, LT + .09, b - .07, YF - .16, mix([88, 62, 42], D, .74)); quad(c, [px(a, z), py(YF, z), px(b, z), py(YF, z), px(b - .07, z), py(YF - .16, z), px(a + .07, z), py(YF - .16, z)], mix(P.fa, D, .45)); R(a, LT, b, LT + .06, 'rgba(' + P.lamp + ',.75)');
        }
        c.globalAlpha = 1;
      }
      var sl = LW * op, dc = mix(P.lift, D, s), dl = mix([210, 120, 96], D, s * 1.05), dk = mix(P.lift, D, Math.min(1, s + .3));
      [[-1, a - sl, x - sl], [1, x + sl, b + sl]].forEach(function (d) {
        R(d[1], LT, d[2], YF, dc); R(d[1] + .04, LT + .1, d[2] - .04, LT + .66, dk); R(d[1] + .055, LT + .115, d[2] - .04, LT + .66, dc); R(d[1] + .04, LT + .8, d[2] - .04, YF - .1, dk); R(d[1] + .055, LT + .815, d[2] - .04, YF - .1, dc);
        R(d[0] < 0 ? d[2] - .012 : d[1], LT, d[0] < 0 ? d[2] : d[1] + .012, YF, d[0] < 0 ? dk : dl);
      });
      c.restore();
      if (o.mode === 'full') window.LiftGame.dirt(c, px(a, z), py(LT, z), LW * 2 * u, (YF - LT) * u, .6);
      // ป้ายเลขตัวลิฟต์
      oval(c, px(x, z), py(LT - .2, z), .1 * u, .1 * u, mix(P.rail, D, s)); oval(c, px(x, z), py(LT - .2, z), .082 * u, .082 * u, op > .02 ? 'rgb(255,214,140)' : mix([24, 34, 32], D, s * .5));
      c.fillStyle = op > .02 ? '#3a1410' : mix([226, 214, 180], D, s * .7); c.font = '700 ' + .12 * u + 'px "Chakra Petch",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, px(x, z), py(LT - .195, z));
    });
  }
  function liftRects(W, H) { var K = cam(W, H), u = K.f / K.stop; return LIFTX.map(function (x) { return { x: K.x + (x - LW) * u, y: K.y + LT * u, w: LW * 2 * u, h: (YF - LT) * u, cx: x }; }); }

  /* ในลิฟต์: o.gap ประตูเปิด 0..1, o.yaw หันหน้า, o.light 0..1, o.view 'door' หรือ 'mirror' */
  function room(c, W, H, o) {
    var P = PAL[o.mode], D = P.dark, li = 1 - (o.light == null ? 1 : o.light), A = o.area, cx = A.x + A.w / 2, ww = Math.min(A.w * .74, A.h * .74), wh = A.h * .8, y0 = A.y + A.h * .1, dx = (o.yaw || 0) * A.w * .62, x0 = cx - ww / 2 - dx, x1 = x0 + ww, y1 = y0 + wh, fl = o.flick || 0;
    li = Math.min(1, li + fl); function m(a, k) { return mix(a, D, Math.min(1, li * .97 + (k || 0))); }
    c.fillStyle = mix(D, D, 0); c.fillRect(0, 0, W, H);
    var ox0 = A.x - A.w * .6 - dx * 1.7, ox1 = A.x + A.w * 1.6 - dx * 1.7, oy0 = A.y - A.h * .55, oy1 = A.y + A.h * 1.6, wood = o.mode === 'kid' ? [160, 104, 62] : [98, 64, 42];
    quad(c, [ox0, oy0, ox1, oy0, x1, y0, x0, y0], m(P.ceil, .15)); quad(c, [ox0, oy1, ox1, oy1, x1, y1, x0, y1], m(P.fb, .1));
    for (var t = 1; t < 5; t++) { var k = t / 5; quad(c, [ox0 + (ox1 - ox0) * (k - .012), oy1, ox0 + (ox1 - ox0) * (k + .012), oy1, x0 + ww * (k + .004), y1, x0 + ww * (k - .004), y1], m(P.fa, .2)); }
    [[x0, ox0], [x1, ox1]].forEach(function (e, i) {
      quad(c, [e[0], y0, e[1], oy0, e[1], oy1, e[0], y1], m(wood, .22 + i * .08));
      for (var j = 1; j < 4; j++) { var q = j / 4.2, X = e[0] + (e[1] - e[0]) * q * q; line(c, [X, y0 + (oy0 - y0) * q * q, X, y1 + (oy1 - y1) * q * q], 2, m(D, 0)); }
      quad(c, [e[0], y0 + wh * .56, e[1], oy0 + (oy1 - oy0) * .56, e[1], oy0 + (oy1 - oy0) * .6, e[0], y0 + wh * .585], m(P.rail, .05));
    });
    // ไฟเพดาน
    quad(c, [cx - dx * 1.3 - ww * .34, A.y + A.h * .012, cx - dx * 1.3 + ww * .34, A.y + A.h * .012, cx - dx + ww * .24, y0 - 4, cx - dx - ww * .24, y0 - 4], 'rgba(' + P.lamp + ',' + (.92 * (1 - li)) + ')');
    if (o.view === 'mirror') {
      c.fillStyle = m(wood, .1); c.fillRect(x0, y0, ww, wh); var mx = x0 + ww * .1, my = y0 + wh * .08, mw = ww * .8, mh = wh * .7;
      c.fillStyle = m(P.rail, 0); c.fillRect(mx - 6, my - 6, mw + 12, mh + 12); var g = c.createLinearGradient(mx, my, mx + mw, my + mh); g.addColorStop(0, m([128, 160, 156], .18)); g.addColorStop(1, m([40, 64, 66], .3)); c.fillStyle = g; c.fillRect(mx, my, mw, mh);
      if (o.inside) { c.save(); c.beginPath(); c.rect(mx, my, mw, mh); c.clip(); o.inside(c, mx, my, mw, mh); c.globalAlpha = .1 * (1 - li); quad(c, [mx + mw * .1, my, mx + mw * .32, my, mx + mw * .02, my + mh, mx - mw * .2, my + mh], '#fff'); quad(c, [mx + mw * .42, my, mx + mw * .5, my, mx + mw * .2, my + mh, mx + mw * .12, my + mh], '#fff'); c.restore(); }
      c.fillStyle = m(P.rail, .05); c.fillRect(x0, y0 + wh * .85, ww, wh * .03);
      return { cx: cx - dx, y0: y0, y1: y1, w: ww, h: wh };
    }
    // ประตู
    c.fillStyle = m(P.rail, .1); c.fillRect(x0, y0, ww, wh); var dx0 = x0 + ww * .1, dw = ww * .8, dy = y0 + wh * .16, dh = wh * .84, gp = (o.gap || 0) * dw * .5, mid = dx0 + dw / 2;
    c.save(); c.beginPath(); c.rect(dx0, dy, dw, dh); c.clip(); c.fillStyle = '#020303'; c.fillRect(dx0, dy, dw, dh);
    if (o.inside) o.inside(c, dx0, dy, dw, dh);
    [[dx0 - gp, -1], [mid + gp, 1]].forEach(function (e) {
      c.fillStyle = m(P.lift, .02); c.fillRect(e[0], dy, dw / 2, dh); c.fillStyle = m(P.lift, .34); c.fillRect(e[0] + dw * .07, dy + dh * .07, dw * .36, dh * .4); c.fillRect(e[0] + dw * .07, dy + dh * .55, dw * .36, dh * .38); c.fillStyle = m(P.lift, .1); c.fillRect(e[0] + dw * .08, dy + dh * .08, dw * .35, dh * .39); c.fillRect(e[0] + dw * .08, dy + dh * .56, dw * .35, dh * .37);
      c.fillStyle = m([214, 128, 104], .1); c.fillRect(e[1] < 0 ? e[0] + dw / 2 - 2 : e[0], dy, 2, dh);
    });
    if (o.mode === 'full') { c.save(); c.beginPath(); c.rect(dx0, dy, dw / 2 - gp, dh); c.rect(mid + gp, dy, dw / 2 - gp, dh); c.clip(); window.LiftGame.dirt(c, dx0, dy, dw, dh, .8 * (1 - li)); c.restore(); }
    if (o.over) o.over(c, dx0, dy, dw, dh, mid, gp); c.restore();
    // จอบอกชั้น
    var lw = ww * .26, lh = wh * .1, lx = x0 + ww / 2 - lw / 2, ly = y0 + wh * .03; c.fillStyle = '#0a0404'; c.fillRect(lx, ly, lw, lh);
    c.fillStyle = 'rgba(255,72,52,' + (o.led === '' ? 0 : 1) + ')'; c.font = '700 ' + lh * .86 + 'px "Chakra Petch",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.led || '', lx + lw / 2, ly + lh * .54);
    return { cx: cx - dx, y0: y0, y1: y1, w: ww, h: wh };
  }

  (window.LiftGame = window.LiftGame || {}).art = { mix: mix, quad: quad, oval: oval, line: line, ghost: ghost, face: face, sprite: sprite, corridor: corridor, room: room, cam: cam, liftRects: liftRects, PAL: PAL, paint: paint };
})();
