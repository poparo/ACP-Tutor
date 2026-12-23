/* ผีของโหมดหลอนเต็มที่: ปั้นหน้าเป็นผิวนูนต่ำแล้วคำนวณแสงเงาทีละพิกเซล + ผิวด่าง + ผมเป็นเส้น + เม็ดฟิล์ม
   คืนภาพขนาด 640 x 1024 (กรอบ 400 x 640 ขยาย 1.6 เท่า) */
(function () {
  'use strict';
  var LG = window.LiftGame = window.LiftGame || {}, TB = new Float32Array(65536), i;
  (function () { var s = 7; for (i = 0; i < 65536; i++) { s = (s * 16807) % 2147483647; TB[i] = s / 2147483647; } })();
  function vn(x, y) { var a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); var p = (a & 255) + ((b & 255) << 8), q = ((a + 1) & 255) + ((b & 255) << 8), r = (a & 255) + (((b + 1) & 255) << 8), t = ((a + 1) & 255) + (((b + 1) & 255) << 8); return (TB[p] * (1 - u) + TB[q] * u) * (1 - v) + (TB[r] * (1 - u) + TB[t] * u) * v; }
  function fbm(x, y) { return vn(x, y) * .5 + vn(x * 2.1 + 9, y * 2.1) * .27 + vn(x * 4.3, y * 4.3 + 5) * .15 + vn(x * 9.1, y * 9.1) * .08; }
  function G(x, s) { x /= s; return Math.exp(-x * x); }
  function sm(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

  /* mw/mh ปากกว้าง/สูง, my ตำแหน่งปาก, jaw คางยาว, eye: hole ball sewn, side เงาบังข้างไหน, hair จำนวนเส้น, veil ผมปรกหน้า */
  var K = {
    chaser: { mw: .40, mh: .52, my: .66, jaw: 1.34, eye: 'hole', side: -.5, hair: 26, hl: 210, veil: 0, tone: [178, 174, 156], arm: 1.25 },
    blind:  { mw: .26, mh: .30, my: .64, jaw: 1.16, eye: 'sewn', side: .45, hair: 70, hl: 330, veil: .12, tone: [186, 172, 150], arm: 1 },
    behind: { mw: .60, mh: .20, my: .52, jaw: 1.04, eye: 'ball', side: -.7, hair: 520, hl: 540, veil: .5, tone: [170, 172, 166], arm: 1, tilt: .42, smile: .34 },
    climb:  { mw: .38, mh: .58, my: .70, jaw: 1.42, eye: 'hole', side: .55, hair: 480, hl: 560, veil: .42, tone: [150, 164, 152], arm: 1.4 },
    child:  { mw: .52, mh: .15, my: .50, jaw: .98, eye: 'ball', side: .4, hair: 480, hl: 262, veil: .3, tone: [188, 178, 166], arm: .9, smile: .3, big: 1.35 },
    crowd:  { mw: .54, mh: .26, my: .56, jaw: 1.1, eye: 'ball', side: -.4, hair: 40, hl: 240, veil: .05, tone: [164, 170, 146], arm: 1, smile: .22 },
    corner: { mw: .36, mh: .62, my: .72, jaw: 1.46, eye: 'hole', side: -.65, hair: 620, hl: 580, veil: .6, tone: [172, 168, 172], arm: 1.15 },
    mirror: { mw: .20, mh: .10, my: .54, jaw: 1.06, eye: 'ball', side: .7, hair: 560, hl: 560, veil: .55, tone: [146, 172, 170], arm: 1, big: 1.15 },
    duel:   { mw: .50, mh: .22, my: .54, jaw: 1.12, eye: 'ball', side: .5, hair: 300, hl: 300, veil: .16, tone: [182, 164, 152], arm: 1.1, smile: .42 },
    seek:   { mw: .30, mh: .46, my: .64, jaw: 1.28, eye: 'hole', side: .6, hair: 340, hl: 420, veil: .34, tone: [168, 160, 140], arm: 1.3 },
    me:     { mw: .34, mh: .44, my: .62, jaw: 1.2, eye: 'hole', side: -.45, hair: 120, hl: 230, veil: .1, tone: [168, 178, 176], arm: 1 }
  };

  function head(k, S) { // วาดเฉพาะหัว กรอบ 220 x 300 เริ่มที่ (90,40)
    var P = K[k], w = Math.round(220 * S), h = Math.round(300 * S), v = document.createElement('canvas'); v.width = w; v.height = h; var c = v.getContext('2d'), im = c.createImageData(w, h), d = im.data, Z = new Float32Array(w * h), x, y, o, seed = k.length * 13 + k.charCodeAt(0), big = P.big || 1, off = seed % 7 * .006;
    var U = new Float32Array(w), px = 1 / S; for (x = 0; x < w; x++) U[x] = (x * px + 90 - 200) / 74;
    function mouth(u, v2) { var mv = v2 - P.my - (P.smile ? -P.smile * (u / P.mw) * (u / P.mw) * .55 + P.smile * .2 : 0) + u * .05, mu = u + .02; return Math.sqrt(mu * mu / (P.mw * P.mw) + mv * mv / (P.mh * P.mh * .25 * (1 + (mv > 0 ? .5 : 0)))) + (vn(u * 9 + seed, v2 * 9) - .5) * .12; }
    for (y = 0; y < h; y++) { var V = (y * px + 40 - 168) / 100; for (x = 0; x < w; x++) {
      var u = U[x], au = Math.abs(u), n = (V > 0 ? 1 - .33 * sm(0, P.jaw * .95, V) : 1 - .05 * V * V) + (vn(V * 3 + seed, 2) - .5) * .05, vy = V > 0 ? V / P.jaw : V / 1.02, r = 1 - (u / n) * (u / n) - vy * vy, z;
      if (r <= 0) { Z[y * w + x] = -9; continue; }
      z = Math.sqrt(r) * .95 + .17 * G(V + .30, .1) * G(u, .6) - .44 * (G(u - .39 - off, .23) + G(u + .39 - off, .21)) * G(V + .09, .19 * big)
        + .19 * G(u + .01, .15) * sm(-.4, .1, V) * (1 - sm(.24, .34, V)) + .1 * G(u, .16) * G(V - .22, .07) - .13 * (G(u - .09, .045) + G(u + .09, .045)) * G(V - .29, .035)
        + .12 * G(au - .6, .15) * G(V - .16, .1) - .26 * G(au - .5, .15) * G(V - .5, .24) + .09 * G(u, .2) * G(V - P.jaw * .9, .1) - .07 * G(u, .05) * G(V + .5, .3);
      var m = mouth(u, V); z += .09 * G(m - 1.12, .14) - (m < 1 ? .7 * (1 - m) : 0); z += (fbm(u * 6 + seed, V * 6) - .5) * .058 + (vn(u * 34, V * 34) - .5) * .014;
      Z[y * w + x] = z; } }
    for (y = 1; y < h - 1; y++) { V = (y * px + 40 - 168) / 100; for (x = 1; x < w - 1; x++) {
      o = y * w + x; z = Z[o]; if (z < -5) continue; u = U[x]; var j = o * 4, zl = Z[o - 1], zr = Z[o + 1], zu = Z[o - w], zd = Z[o + w], edge = zl < -5 || zr < -5 || zu < -5 || zd < -5;
      var nx = edge ? 0 : (zl - zr) * 37 * S, ny = edge ? 0 : (zu - zd) * 50 * S, q = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= q; ny *= q;
      // ไฟอ่อนจากด้านล่างเยื้องข้าง กับขอบแสงเย็นอีกฝั่ง
      var s = P.side < 0 ? 1 : -1, key = Math.max(0, nx * .5 * s + ny * .52 + q * .62), rim = Math.pow(Math.max(0, -nx * s * .86 - ny * .3), 2.4) * sm(.45, .85, Math.abs(u)), hid = sm(-1.05, .75, u * s + .28 + V * .16), ao = Math.min(1, Math.max(.05, .34 + z * .72));
      var L = (Math.pow(key, 1.4) * 1.22 * (.13 + .87 * hid) + .035) * ao, sp = Math.pow(Math.max(0, nx * .3 * s + ny * .2 + q * .93), 26) * .14 * hid;
      var mot = fbm(u * 4.2 + 30, V * 4.2 + seed), vein = Math.abs(vn(u * 7 + seed, V * 5.5) + .5 * vn(u * 15, V * 13) - .76), cr = vein < .022 ? .62 : 1, sh = .62 + mot * .68;
      var R = P.tone[0] * L * sh * cr, Gn = P.tone[1] * L * (sh * .96 + .02) * cr, B = P.tone[2] * L * sh * (cr < 1 ? .82 : 1);
      // รอบตาช้ำ
      var ex = Math.min(Math.abs(u - .39 - off), Math.abs(u + .39 - off)), soc = G(ex, .27) * G(V + .07, .26 * big); R *= 1 - soc * .5; Gn *= 1 - soc * .66; B *= 1 - soc * .58;
      R += rim * 26 + sp * 210; Gn += rim * 36 + sp * 205; B += rim * 42 + sp * 190;
      for (var e = 0; e < 2; e++) { // ลูกตา
        var eu = u - (e ? .39 : -.39) - off, ev = V + .09, er = (P.eye === 'ball' ? .15 : .16) * big, rr = (eu * eu + ev * ev * 1.9) / (er * er), dim = (e ? 1 : -1) * s > 0 ? 1 : .3;
        if (P.eye === 'sewn') { var sv = ev - .04 + eu * eu * 1.2, on = Math.abs(eu) < .2; if (on && Math.abs(sv) < .024) { R *= .06; Gn *= .05; B *= .05; } if (on && Math.abs(((eu + 9) % .066) - .033) < .012 && Math.abs(sv) < .085) { R = 14; Gn = 9; B = 8; } continue; }
        if (rr > 1.5) continue;
        if (P.eye === 'hole') { var f = 1 - sm(.35, 1.5, rr); R *= 1 - f; Gn *= 1 - f; B *= 1 - f; var gl = G(Math.sqrt(eu * eu + ev * ev * 1.9) - 0, .021) * 235 * (dim > .5 ? 1 : .55); R += gl; Gn += gl * .93; B += gl * .78; }
        else if (rr < 1) { var sph = Math.sqrt(1 - rr), rad = Math.sqrt(rr), li = (.2 + sph * .85) * dim * .8, bl = Math.abs(vn(Math.atan2(ev, eu) * 5 + 20, rad * 5 + seed) - .5) < .055 && rad > .4; R = 205 * li; Gn = (bl ? 92 : 196) * li; B = (bl ? 84 : 176) * li; if (rad < .24) { R = Gn = B = 3; } else if (rad < .33) { R *= .5; Gn *= .5; B *= .5; } var gg = G(eu + .045, .017) * G(ev + .035, .015) * 240 * dim; R += gg; Gn += gg; B += gg; }
        else { var lid = sm(1, 1.5, rr); R = R * lid + 9 * (1 - lid); Gn *= lid * .8; B *= lid * .8; }
      }
      m = mouth(u, V); if (m < 1.04) { // ในปาก: มืด มีฟันเก ฝั่งที่โดนแสงเห็นชัดกว่า
        var ins = 1 - sm(.86, 1.04, m); R *= 1 - ins; Gn *= 1 - ins; B *= 1 - ins; var uu = u + (vn(u * 11 + seed, 3) - .5) * .055 + (V - P.my) * u * .12, tw = .064, ti = Math.floor((uu + 5) / tw), tf = (uu + 5) / tw - ti, top = 0, tl = (.075 + TB[(ti * 7 + seed) & 255] * .075) * (P.mh > .4 ? 1 : .9), gapT = TB[(ti * 3 + seed) & 255] < .13;
        var up = 0, st = .02, vv = V; for (var a = 0; a < 9; a++) { vv -= st; if (mouth(u, vv) >= 1) { up = a + 1; break; } } var dn = 0; vv = V; for (a = 0; a < 7; a++) { vv += st; if (mouth(u, vv) >= 1) { dn = a + 1; break; } }
        var dT = up ? up * st : 9, dB = dn ? dn * st : 9, near = dT < tl ? dT / tl : dB < tl * .8 ? dB / (tl * .8) : 9;
        if (near < 1 && !gapT) { var tb = Math.sin(tf * Math.PI) * (1 - near * .45) * (.16 + .7 * hid) * (1 - sm(.92, 1.04, m)); if (tf > .09 && tf < .93) { var tn = .55 + TB[(ti * 11 + seed) & 255] * .5; R += 150 * tb * tn; Gn += 128 * tb * tn; B += 88 * tb * tn; } } }
      d[j] = R; d[j + 1] = Gn; d[j + 2] = B; d[j + 3] = 255 * sm(0, .3, Math.max(0, 1 - Math.pow(Math.abs(u) / 1.02, 14)) * (edge ? .15 : 1)); } }
    c.putImageData(im, 0, 0); return v;
  }

  function body(k, back) { // ชุดเปื้อนกับแขนผอมยาว คำนวณหยาบกว่าหัวเพราะอยู่ในเงา
    var CL = k === 'child' ? [150, 118, 104] : [116, 128, 134], P = K[k], S = .8, w = 320, h = 512, v = document.createElement('canvas'); v.width = w; v.height = h; var c = v.getContext('2d'), im = c.createImageData(w, h), d = im.data, seg = [], s = P.side < 0 ? 1 : -1, x, y, i;
    [-1, 1].forEach(function (m) { var X = 200 + m * 74, e = 548 + (P.arm - 1) * 120, dr = m * 12; seg.push([X, 334, X + m * 22, 436, 9], [X + m * 22, 436, X + dr, e - 30, 7.5]); for (var f = 0; f < 5; f++) { var fx = X + dr + (f - 2) * 5, l = 46 - Math.abs(f - 1.6) * 8; seg.push([X + dr, e - 32, fx, e - 6, 4], [fx, e - 6, fx + (f - 2) * 3 + m * -5, e - 6 + l, 2.6]); } });
    for (y = 170; y < h; y++) for (x = 0; x < w; x++) {
      var X0 = x / S, Y = y / S, half = Y < 286 ? 25 + (Y > 262 ? (Y - 262) * .5 : 0) : Y < 346 ? 34 + Math.sin((Y - 286) / 60 * 1.57) * 50 : 84 + (Y - 326) * .1 + (vn(Y * .02, 4) - .5) * 26, u = (X0 - 200 + (vn(Y * .03, 8) - .5) * 6) / half, a = 0, R = 0, Gn = 0, B = 0, j = (y * w + x) * 4;
      if (Math.abs(u) < 1) { var skin = Y < 296, fold = vn(X0 * .055 + vn(X0 * .02, Y * .012) * 3, Y * .0052) - .5, f2 = vn((X0 + 2) * .055 + vn((X0 + 2) * .02, Y * .012) * 3, Y * .0052) - .5, nx = u * .8 + (fold - f2) * 3.6 * sm(284, 330, Y), L = Math.max(0, .42 + nx * s * .62) * Math.sqrt(1 - u * u), dirt = fbm(X0 * .022, Y * .022 + 9), g = .34 + dirt * .9; g *= 1 - sm(.46, .68, dirt) * .55 * sm(284, 320, Y); L *= g * (1 - sm(330, 640, Y) * .72) * (Y < 330 ? .35 + .65 * sm(262, 340, Y) : 1); var nk = Math.sqrt((X0 - 200) * (X0 - 200) / 1296 + (Y - 284) * (Y - 284) / 700), kk = Y < 284 ? 0 : sm(.95, 1.03, nk), hem = kk > 0 && nk < 1.22 ? (nk < 1.07 ? .35 : 1.3) : 1; L *= hem * (1 - kk * .22 * vn(X0 * .9, Y * .9)); var T = [P.tone[0] + (CL[0] - P.tone[0]) * kk, P.tone[1] + (CL[1] - P.tone[1]) * kk, P.tone[2] + (CL[2] - P.tone[2]) * kk]; /* คอเสื้อ */ R = T[0] * L * .8; Gn = T[1] * L * .8; B = T[2] * L * .78; R *= 1.35; Gn *= 1.35; B *= 1.35; a = sm(0, .1, 1 - Math.abs(u)) * (1 - sm(560, 640, Y + (vn(X0 * .08, 1) - .5) * 70)); }
      if (Y > 306) for (i = 0; i < seg.length; i++) { var q = seg[i], ax = q[2] - q[0], ay = q[3] - q[1], t = Math.max(0, Math.min(1, ((X0 - q[0]) * ax + (Y - q[1]) * ay) / (ax * ax + ay * ay))), ex = X0 - q[0] - ax * t, ey = Y - q[1] - ay * t, slv = i % 12 === 0 && t < .62, rr = q[4] * (slv ? 1.75 : 1) * (.86 + .28 * vn(Y * .09 + i, i)), di = Math.sqrt(ex * ex + ey * ey) / rr; if (di < 1) { var li = Math.max(.05, .3 + ex / rr * s * .62) * Math.sqrt(1 - di * di * .8) * (.6 + fbm(X0 * .1, Y * .1) * .6); var AT = slv ? CL : P.tone; if (slv && t > .54) li *= .4; R = AT[0] * li * .85; Gn = AT[1] * li * .85; B = AT[2] * li * .82; a = Math.max(a, sm(0, .3, 1 - di)); } }
      d[j] = R; d[j + 1] = Gn; d[j + 2] = B; d[j + 3] = a * 255; }
    c.putImageData(im, 0, 0); return v;
  }

  function hair(c, k, front, back) {
    var P = K[k], sd = k.length * 31 + (front ? 5 : 77), n = front ? Math.round(P.hair * (P.veil + .16)) : P.hair, i; function R() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    if (!front && P.hair > 200) { c.fillStyle = '#040505'; c.beginPath(); c.moveTo(200, 54); c.bezierCurveTo(108, 52, 104, 170, 112, P.hl - 60); c.lineTo(288, P.hl - 60); c.bezierCurveTo(296, 170, 292, 52, 200, 54); c.fill(); }
    c.lineCap = 'round';
    for (i = 0; i < n; i++) {
      var a = R() * 2 - 1, gap = front && !back ? (P.side < 0 ? .34 : -.34) : 9; if (front && !back && P.hair > 200 && Math.abs(a - gap) < .1 + R() * .5 && R() < .93) a = a > gap ? Math.min(1, gap + .12 + Math.sqrt(R()) * .8) : Math.max(-1, gap - .12 - Math.sqrt(R()) * .8);
      var x0 = 200 + a * (front ? 46 : 62), x1 = 200 + a * 92 + R() * 10 - 5, x2 = 200 + a * 84 + R() * 34 - 17, yl = P.hl * (.62 + R() * .42), hi = R();
      c.strokeStyle = hi > .93 ? 'rgba(96,104,102,.5)' : hi > .8 ? 'rgba(34,40,40,.8)' : 'rgba(5,6,6,' + (.6 + R() * .4) + ')'; c.lineWidth = .6 + R() * (P.hair > 200 ? 1.9 : 1); c.beginPath(); c.moveTo(x0, 60 + Math.abs(a) * 26 + R() * 6); c.bezierCurveTo(x1, 74 + Math.abs(a) * 30, x1 + R() * 8 - 4, yl * .6, x2, yl); c.stroke();
    }
  }

  // เบลอด้วยการย่อแล้วขยาย ใช้ได้ทุกเบราว์เซอร์
  function soft(src, f) { var a = document.createElement('canvas'); a.width = Math.max(1, src.width * f | 0); a.height = Math.max(1, src.height * f | 0); var c = a.getContext('2d'); c.imageSmoothingEnabled = true; c.drawImage(src, 0, 0, a.width, a.height); return a; }

  LG.horror = function (k, back) {
    var S = 1.6, v = document.createElement('canvas'), c, P = K[k]; v.width = 640; v.height = 1024; c = v.getContext('2d'); c.scale(S, S);
    if (k === 'child') { c.translate(200, 640); c.scale(.86, .86); c.translate(-200, -640); }
    var bd = body(k); c.save(); if (!P.tilt) hair(c, k, false, back); c.restore(); c.drawImage(bd, 0, 0, 400, 640);
    c.save(); if (P.tilt) { c.translate(200, 285); c.rotate(P.tilt); c.translate(-200, -285); hair(c, k, false, back); }
    if (!back) { var hd = head(k, S); c.drawImage(hd, 90, 40, 220, 300); c.globalAlpha = .4; c.drawImage(soft(hd, .3), 90, 40, 220, 300); c.globalAlpha = 1; }
    hair(c, k, true, back); if (back) { hair(c, k, true, true); hair(c, k, false, true); } c.restore();
    // เงาดำไหลลงมาจากบนหัวกับกลืนหายช่วงล่าง
    c.globalCompositeOperation = 'source-atop'; var g = c.createLinearGradient(0, 50, 0, 640); g.addColorStop(0, 'rgba(2,4,4,.78)'); g.addColorStop(.14, 'rgba(2,4,4,.16)'); g.addColorStop(.5, 'rgba(2,4,4,.12)'); g.addColorStop(1, 'rgba(2,4,4,.75)'); c.fillStyle = g; c.fillRect(-60, 0, 520, 640); return v;
  };

  var grain = null, dirt = null;
  LG.film = function (c, W, H, t, k0) { // k0 ความมืดรอบจอ ปกติ 1 // เม็ดฟิล์มกับความมืดรอบจอ
    if (!grain) { grain = document.createElement('canvas'); grain.width = grain.height = 192; var g = grain.getContext('2d'), im = g.createImageData(192, 192); for (i = 0; i < im.data.length; i += 4) { var n = Math.random(); im.data[i] = im.data[i + 1] = im.data[i + 2] = n * 255; im.data[i + 3] = 34; } g.putImageData(im, 0, 0); }
    var T = 230, k = Math.floor(t * 14), ox = -(TB[k & 65535] * T), oy = -(TB[(k * 7 + 3) & 65535] * T), x, y; for (y = oy; y < H; y += T) for (x = ox; x < W; x += T) c.drawImage(grain, x, y, T, T);
    var v = c.createRadialGradient(W / 2, H * .44, Math.min(W, H) * .2, W / 2, H * .46, Math.max(W, H) * .62); k0 = k0 == null ? 1 : k0; v.addColorStop(0, 'rgba(0,2,2,0)'); v.addColorStop(.55, 'rgba(0,2,2,' + .3 * k0 + ')'); v.addColorStop(1, 'rgba(0,2,2,' + .88 * k0 + ')'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  };
  LG.dirt = function (c, x, y, w, h, a) { // คราบบนผนัง
    if (!dirt) { dirt = document.createElement('canvas'); dirt.width = dirt.height = 256; var g = dirt.getContext('2d'), im = g.createImageData(256, 256), X, Y, j; for (Y = 0; Y < 256; Y++) for (X = 0; X < 256; X++) { j = (Y * 256 + X) * 4; var n = fbm(X * .03, Y * .03), dr = vn(X * .13, Y * .008) * sm(.5, .74, vn(X * .13, 3)), q = sm(.46, .74, n) * .8 + dr * .8 + (vn(X * .7, Y * .7) - .5) * .2; im.data[j] = 9; im.data[j + 1] = 9; im.data[j + 2] = 6; im.data[j + 3] = Math.max(0, Math.min(1, q)) * 235; } g.putImageData(im, 0, 0); }
    c.save(); c.globalAlpha *= a; c.drawImage(dirt, x, y, w, h); c.restore();
  };
})();
