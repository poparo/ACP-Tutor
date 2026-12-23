/* จอแตกตอนกดปุ่มเรียกลิฟต์รัวๆ
   วาดรอยแตกเก็บไว้ในผืนผ้าใบครั้งเดียวต่อขั้น แล้วแค่ปรับความสว่างของแสงที่ลอดออกมา จึงลื่นบนมือถือ */
(function () {
  function glass(host, W, H, d, warm, holes) { // holes: [x, y, กว้าง, สูง] จุดที่ต้องอ่านออก รอยแตกตรงนั้นจางลง
    host.insertAdjacentHTML('beforeend', '<canvas class="glass" aria-hidden="true"></canvas><canvas class="glass lit" aria-hidden="true"></canvas>');
    var L = host.querySelectorAll('.glass'), lines = L[0], glow = L[1], buf = document.createElement('canvas'), webs = [], diag = Math.sqrt(W * W + H * H), on = true;
    [lines, glow].forEach(function (v) { v.width = Math.round(W * d); v.height = Math.round(H * d); v.getContext('2d').scale(d, d); });
    function R(a, b) { return a + Math.random() * (b - a); }

    // ใยแมงมุมหนึ่งจุดกระแทก: เส้นรัศมีตัดกับวงแหวนที่ห่างขึ้นเรื่อยๆ ช่องระหว่างเส้นคือเศษกระจก
    function web(x, y, size) {
      var n = Math.round(R(11, 14)), a0 = R(0, 6), rays = [], i, j, r, rings = [0], cells = [];
      for (r = size * .028; r < diag; r *= R(1.55, 1.85)) rings.push(r);
      for (i = 0; i < n; i++) { var a = a0 + (i + R(-.3, .3)) / n * 6.283, bend = 0, ray = [[x, y]]; for (j = 1; j < rings.length; j++) { bend += R(-.055, .055); r = rings[j] * (j > 1 ? R(.8, 1.22) : R(.6, 1.4)); ray.push([x + Math.cos(a + bend) * r, y + Math.sin(a + bend) * r]); } rays.push(ray); }
      for (j = 1; j < rings.length; j++) for (i = 0; i < n; i++) { var A = rays[i], B = rays[(i + 1) % n]; cells.push({ j: j, p: j === 1 ? [A[0], A[1], B[1]] : [A[j - 1], A[j], B[j], B[j - 1]], ring: Math.random() < (j < 3 ? .9 : j < 4 ? .62 : .34), ray: Math.random() < (j < 4 ? 1 : .8), dx: R(-1, 1) * (3 + j * .8), dy: R(-1, 1) * (3 + j * .8), tone: R(-1, 1), hot: Math.random() }); }
      // เส้นรัศมีไม่ขาดตอน: ถ้าช่วงในหายไป ช่วงนอกต้องหายด้วย
      for (i = 0; i < n; i++) { var cut = false; cells.forEach(function (q, k) { if (k % n !== i) return; if (cut) q.ray = false; if (!q.ray) cut = true; }); }
      // รอยจริงไม่ตรงเป็นไม้บรรทัด หักย่อยๆ และแตกแขนงเป็นรอยเส้นผม
      function jag(a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy), m = Math.max(1, Math.min(9, Math.round(len / 17))), o = [a], off = 0; for (var k = 1; k < m; k++) { off = off * .5 + R(-1, 1) * Math.min(3.4, len * .035); o.push([a[0] + dx * k / m - dy / len * off, a[1] + dy * k / m + dx / len * off]); } o.push(b); return o; }
      cells.forEach(function (q) {
        q.lines = []; if (q.ray) q.lines.push([q.j, jag(q.p[0], q.p[1])]); if (q.ring) q.lines.push([q.j + .7, jag(q.p[1], q.p[2])]); q.hair = [];
        q.lines.forEach(function (l) { l[1].forEach(function (a, k) { if (!k || Math.random() > .2) return; var b = l[1][k - 1], an = Math.atan2(a[1] - b[1], a[0] - b[0]) + (Math.random() < .5 ? 1 : -1) * R(.35, .9), e = R(10, 26 + q.j * 11); q.hair.push(jag(a, [a[0] + Math.cos(an) * e, a[1] + Math.sin(an) * e])); }); });
      });
      return { x: x, y: y, cells: cells, reach: 0, max: rings.length - 1 };
    }
    function poly(c, p) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); }
    function path(c, l, w, col, ox) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); l.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0] + ox, p[1] + ox); }); c.stroke(); }

    function paint() {
      var c = lines.getContext('2d'), g = glow.getContext('2d'); c.clearRect(0, 0, W, H); g.clearRect(0, 0, W, H); c.lineCap = g.lineCap = 'round';
      webs.forEach(function (w) {
        var live = w.cells.filter(function (q) { return q.j <= w.reach; });
        live.forEach(function (q) { // เศษแต่ละชิ้นเอียงไม่เท่ากัน จึงสะท้อนแสงต่างกัน
          var a = q.p[0], b = q.p[q.p.length > 3 ? 2 : 1], fade = q.j === w.reach && w.reach < w.max ? .35 : 1, gr = c.createLinearGradient(a[0], a[1], b[0], b[1]), t = q.tone;
          if (t > .1) { gr.addColorStop(0, 'rgba(214,232,240,' + .17 * t * fade + ')'); gr.addColorStop(.6, 'rgba(214,232,240,' + .03 * fade + ')'); gr.addColorStop(1, 'rgba(214,232,240,' + .1 * t * fade + ')'); }
          else { gr.addColorStop(0, 'rgba(0,4,8,' + .34 * -Math.min(0, t) * fade + ')'); gr.addColorStop(1, 'rgba(0,4,8,' + .08 * fade + ')'); }
          c.fillStyle = gr; poly(c, q.p); c.fill();
        });
        live.forEach(function (q) { // ร่องแตก: เงาหนา ขอบกระจกสว่างเหลื่อมกัน
          q.hair.forEach(function (l) { path(c, l, 1.3, 'rgba(0,2,5,.5)', .6); path(c, l, .6, 'rgba(226,240,246,.5)', -.2); });
          q.lines.forEach(function (o) { var l = o[1], k = Math.max(.25, 1 - o[0] / (w.max + 1)); path(c, l, 3 * k + .8, 'rgba(0,2,5,.8)', .6); path(c, l, 1 * k + .25, 'rgba(226,240,246,' + (.22 + .4 * k) + ')', -.8); if (q.tone > .2) path(c, l, .6, 'rgba(255,255,255,' + .3 * k + ')', 2); });
        });
        // จุดที่นิ้วกระแทก กระจกละเอียดเป็นผง
        for (var i = 0; i < 46; i++) { var an = R(0, 6.283), r = Math.pow(Math.random(), 1.6) * diag * .034, x = w.x + Math.cos(an) * r, y = w.y + Math.sin(an) * r, s = R(1, 4.2); c.fillStyle = Math.random() < .5 ? 'rgba(235,244,248,' + R(.15, .6) + ')' : 'rgba(0,3,6,' + R(.3, .8) + ')'; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * R(.4, 1), y + s * R(.2, 1)); c.lineTo(x - s * R(.4, 1), y + s * R(0, .7)); c.fill(); }
        // แสงจากหลังจอลอดตามร่อง
        var col = warm ? '255,206,128' : '150,226,255', core = warm ? '255,240,206' : '226,250,255'; g.save(); g.globalCompositeOperation = 'lighter';
        // แผ่นแสงส่องเฉียงออกจากร่องใหญ่
        live.forEach(function (q) {
          if (q.hot < .66 || q.j < 2 || !q.ray) return; var a = q.p[0], b = q.p[1], e = q.p[2], f = q.p[3] || b, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, gg = g.createLinearGradient(mx, my, mx + ((e[0] + f[0]) / 2 - mx) * .8, my + ((e[1] + f[1]) / 2 - my) * .8); gg.addColorStop(0, 'rgba(' + col + ',.5)'); gg.addColorStop(.3, 'rgba(' + col + ',.18)'); gg.addColorStop(1, 'rgba(' + col + ',0)'); g.shadowBlur = 0; g.fillStyle = gg; poly(g, q.p); g.fill();
        });
        live.forEach(function (q) {
          if (q.hot < .4) return; var hot = (q.hot - .4) / .6; q.lines.forEach(function (o) { var l = o[1], k = (.35 + .65 * hot) * Math.max(.5, 1 - o[0] / (w.max + 4)); g.shadowColor = 'rgba(' + col + ',1)';
            g.shadowBlur = 30 * k * d; path(g, l, 2 + 5 * k, 'rgba(' + col + ',' + .4 * k + ')', 0); g.shadowBlur = 10 * d; path(g, l, 1 + 2.6 * k, 'rgba(' + col + ',' + .8 * k + ')', 0); g.shadowBlur = 3 * d; path(g, l, .6 + 1.5 * k, 'rgba(' + core + ',' + Math.min(1, .4 + .8 * k) + ')', 0); });
        });
        var rr = g.createRadialGradient(w.x, w.y, 0, w.x, w.y, diag * .13); rr.addColorStop(0, 'rgba(' + core + ',.5)'); rr.addColorStop(.25, 'rgba(' + col + ',.2)'); rr.addColorStop(1, 'rgba(' + col + ',0)'); g.shadowBlur = 0; g.fillStyle = rr; g.fillRect(0, 0, W, H); g.restore();
      });
    }
    function clean() { (holes || []).forEach(function (r) { [lines, glow].forEach(function (v, i) { var c = v.getContext('2d'); c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.34)'; for (var k = 0; k < 4; k++) { c.beginPath(); if (r[3] > r[2] * .5) c.arc(r[0] + r[2] / 2, r[1] + r[3] / 2, r[2] / 2 - k * 4 + 2, 0, 7); else c.rect(r[0] + k * 4 - 6, r[1] + k * 3 - 4, r[2] - k * 8 + 12, r[3] - k * 6 + 8); c.fill(); } c.restore(); }); }); }
    return {
      get webs() { return webs; },
      hit: function (x, y, stage) { // ขั้นแรกแตกตรงนิ้ว ขั้นต่อไปลามออก ขั้นที่ 4 แตกอีกจุด
        if (!on) return; if (!webs.length || stage === 4) webs.push(web(stage === 4 ? W * (Math.random() < .5 ? R(.05, .13) : R(.87, .95)) : x, stage === 4 ? H * R(.06, .16) : y, diag)); webs.forEach(function (w, i) { w.reach = Math.min(w.max, w.reach + (w.reach ? 1 : i ? 3 : 4)); }); paint(); clean();
      },
      // เลื่อนภาพข้างหลังให้เหลื่อมตามเศษกระจก
      shift: function (c, cv) {
        if (!on || !webs.length) return; if (buf.width !== cv.width || buf.height !== cv.height) { buf.width = cv.width; buf.height = cv.height; } var b = buf.getContext('2d'); b.drawImage(cv, 0, 0);
        webs.forEach(function (w) { w.cells.forEach(function (q) {
          if (q.j < 2 || q.j > w.reach) return; var xs = q.p.map(function (p) { return p[0]; }), ys = q.p.map(function (p) { return p[1]; }), x0 = Math.max(0, Math.min.apply(0, xs)), y0 = Math.max(0, Math.min.apply(0, ys)), x1 = Math.min(W, Math.max.apply(0, xs)), y1 = Math.min(H, Math.max.apply(0, ys)); if (x1 - x0 < 6 || y1 - y0 < 6) return;
          var sx = Math.max(0, Math.min(W - (x1 - x0), x0 + q.dx)), sy = Math.max(0, Math.min(H - (y1 - y0), y0 + q.dy)); c.save(); poly(c, q.p); c.clip(); c.drawImage(buf, sx * d, sy * d, (x1 - x0) * d, (y1 - y0) * d, x0, y0, x1 - x0, y1 - y0); c.restore();
        }); });
      },
      // แสงวูบช้าๆ เหมือนจอใกล้ดับ ช้ากว่า 1 ครั้งต่อวินาที ไม่กะพริบ
      tick: function (t) { if (on && webs.length) glow.style.opacity = (.56 + .16 * Math.sin(t * 1.9) + .1 * Math.sin(t * 4.7 + 1)).toFixed(3); },
      clear: function () { on = false; lines.remove(); glow.remove(); }
    };
  }
  (window.LiftGame = window.LiftGame || {}).glass = glass;
})();
