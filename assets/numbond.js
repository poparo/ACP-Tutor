/* Number bond: แบ่งของเอง แล้วพิมพ์ตัวเลข · ฉากแรก สัตว์แบ่งขนม
   แกนของเกมอยู่ใน assets/numgame.js (วิธีเพิ่มฉากอยู่หัวไฟล์นั้น) ค่าของเกมมาจาก data/games/numbond.json
   ง่าย q = { n, a } คนแรกได้ a อีกคนได้เท่าไร · กลาง q = { n } แบ่งให้ครบทุกแบบ (สลับข้างนับเป็นแบบเดียวกัน)
   ยาก q = { a, b } แยกฝั่งละ 5 รวมเป็น 10 แล้วรวมเศษ เช่น 8 + 7: 8 = 5 + 3, 7 = 5 + 2, 5 + 5 = 10, 3 + 2 = 5, 10 + 5 = 15
   S.it = ของแต่ละชิ้น { id, z: อยู่ที่ไหน, own: ที่เริ่ม } ง่ายกับกลาง T = กองรวม A B = สองฝั่ง · ยาก A B = จานตั้งต้น FA FB = ช่องละ 5
   ฉากต้องตั้ง S.z = กรอบของแต่ละที่ [x, y, w, h] ให้การลากรู้ว่าวางตรงไหน */
(function () {
  'use strict';
  const N = window.NumGame, S = N.S, INK = N.INK, R = N.R, C = N.C, P = N.P, T = N.T, G = N.G, head = N.head, token = N.token, num = N.num, sign = N.sign, box = N.box, blank = N.blank, rnd = N.rnd;
  const say = () => N.scene().say, cnt = z => S.it.filter(i => i.z === z).length, ways = q => q.n >> 1;
  const COOKIE = C(0, 0, 13, '#d99a55') + C(0, 0, 13, 'none', 'stroke="#b97a38" stroke-width="2"') + P('M-8 -7q3 -3 7 -3', 'none', '#f3c98f', 2.4) + [[-5, -2], [4, -5], [6, 3], [-1, 5], [-7, 5], [0, -1]].map(a => C(a[0], a[1], 1.9, '#5f3517')).join('');
  const DONUT = C(0, 0, 13, '#e0a566') + P('M-12 0C-12 -16 12 -16 12 0C12 5 9 3 7 6C5 9 2 6 0 8C-3 10 -5 6 -7 7C-10 8 -12 4 -12 0z', '#ff8fb5') + C(0, 0, 4, '#fff3da') + P('M-7 -5l2 -2M4 -8l2 2M7 0l0 3M-8 2l2 1M-1 -9l-1 0', 'none', '#fff', 2.2);

  const scenes = {
    snack: {
      name: 'สัตว์แบ่งขนม', sky: '#ffeec9', who: 'rabbit',
      say: {
        go: 'ที่เหลือให้กระต่าย',
        one: q => `ขนม ${q.n} ชิ้น ลากให้หมี ${q.a} ชิ้น ที่เหลือเป็นของกระต่าย`,
        all: (q, k) => `ขนม ${q.n} ชิ้น ลากให้หมีกี่ชิ้นก็ได้ หาให้ครบ ${k} แบบ`,
        five: 'ลากขนมลงกล่องฝั่งละ 5 ชิ้น ให้กล่องเต็ม 10',
        full: 'ช่องนี้ครบ 5 แล้ว ที่เหลือคือเศษ',
        want: (a, n) => `หมีขอ ${a} ชิ้น ตอนนี้ได้ ${n} ชิ้น`,
        none: 'ทั้งสองตัวต้องได้ขนมอย่างน้อย 1 ชิ้น',
        same: (a, b) => `แบบ ${a} กับ ${b} มีแล้ว ลองให้หมีจำนวนอื่น`,
        ask: 'กระต่ายได้ขนมกี่ชิ้น', hint: 'นับขนมในจานกระต่ายทีละชิ้น',
        ask1: (x, y) => `กล่องเต็ม 10 แล้ว เศษ ${x} กับ ${y} รวมเป็นเท่าไร`, hint1: 'นับขนมในจานเศษ',
        ask2: r => `ในกล่องมี 10 เศษมี ${r} รวมทั้งหมดเท่าไร`
      },
      paint(W, H) {
        const q = S.q, live = S.ph === 'do'; S.z = {};
        let o = '', tk = '';
        for (let x = 0; x < W; x += 36) o += R(x, 0, 18, H, 0, '#ffe2ac', 'opacity=".6"');
        for (let y = 0; y < H; y += 36) o += R(0, y, W, 18, 0, '#ffd58f', 'opacity=".45"');
        const badge = (x, y, t, f = '#a9703f') => C(x, y, 17, f, 'stroke="#fff" stroke-width="3"') + T(x, y + 7, t, 20, '#fff');
        const plate = (x, y, w, h) => R(x, y + 5, w, h, 20, '#8a5a2c', 'opacity=".25"') + R(x, y, w, h, 20, '#fff') + R(x + 6, y + 6, w - 12, h - 12, 15, 'none', 'stroke="#f0dcc0" stroke-width="2"');
        const lay = (z, x, y, w, per, s, art, h) => { const l = S.it.filter(i => i.z === z), rows = Math.ceil(l.length / per) || 1; l.forEach((it, i) => { const row = i / per | 0, n = Math.min(per, l.length - row * per); tk += token(it.id, x + w / 2 + (i % per - (n - 1) / 2) * s, y + h / 2 + (row - (rows - 1) / 2) * s, G(0, 0, (s - 3) / 28, art), live); }); };
        if (!q.b) {
          const tw = Math.min(W - 40, 330), th = Math.min(H * .34, 110), tx = (W - tw) / 2, ty = 12, pw = Math.min(W / 2 - 16, 260), ph = Math.min(H * .38, 150), py = H - ph - 14, ax = W / 2 - pw - 6, bx = W / 2 + 6;
          const s = Math.min(38, (tw - 24) / 5, (th - 12) / 2), sp = Math.min(38, (pw - 14) / 5, (ph - 12) / 2.05), fk = Math.min(1.5, (py - ty - th + 14) / 34);
          o += P(`M${W / 2} ${ty + th - 10}L${ax + pw / 2} ${py + 14}M${W / 2} ${ty + th - 10}L${bx + pw / 2} ${py + 14}`, 'none', '#a9703f', 9);
          o += plate(tx, ty, tw, th) + G(ax + 28, py - 12 * fk, fk, head('bear', !live)) + G(bx + pw - 28, py - 12 * fk, fk, head('rabbit', !live)) + plate(ax, py, pw, ph) + plate(bx, py, pw, ph);
          if (live) o += R(ax + 3, py + 3, pw - 6, ph - 6, 17, 'none', 'stroke="#ffb03a" stroke-width="3.5" stroke-dasharray="9 7" class="nb-next"');
          o += badge(tx + 8, ty + 10, q.n) + badge(ax + pw - 14, py, !q.a ? (live ? '?' : cnt('A')) : q.a, '#d9682b') + badge(bx + 14, py, S.ph === 'done' || S.ph === 'show' ? cnt('B') : '?', '#7a5bd6');
          if (!live) for (let i = 0; i < q.n; i++) { const r = i / 5 | 0, c = Math.min(5, q.n - r * 5), rows = Math.ceil(q.n / 5); o += C(tx + tw / 2 + (i % 5 - (c - 1) / 2) * s, ty + th / 2 + (r - (rows - 1) / 2) * s, s * .37, '#fbf3e4', 'stroke="#e3cfae" stroke-width="2" stroke-dasharray="4 4"'); }
          lay('T', tx, ty, tw, 5, s, COOKIE, th); lay('A', ax, py, pw, 5, sp, COOKIE, ph); lay('B', bx, py, pw, 5, sp, COOKIE, ph);
          S.z = { T: [tx, ty, tw, th], A: [0, py - 40, W / 2, H - py + 40], B: [W / 2, py - 40, W / 2, H - py + 40] };
          return o + tk;
        }
        const s = Math.min(40, (W - 40) / 10.6), pw = W / 2 - 12, sp = Math.min(38, (pw - 16) / 5), py = 34, ph = live ? sp * 2 + 12 : 38, gap = (H - ph - py - (s + 16) * 2 - 10) / 2, bw = s * 10 + 26, bx = (W - bw) / 2, by = py + ph + gap, rw = Math.min(W - 70, sp * 8 + 40), rx = (W - rw) / 2, rh = s + 16, ry = by + s + 16 + gap;
        const la = 8 + pw / 2, lb = W - 8 - pw / 2, x = q.a - 5, y = q.b - 5, cut = !live;
        o += P(`M${la} ${py + ph - 10}L${bx + bw * .27} ${by + 6}M${lb} ${py + ph - 10}L${bx + bw * .73} ${by + 6}`, 'none', '#e0862f', 8) + P(`M22 ${py + ph - 8}C6 ${by} 6 ${ry + rh / 2} ${rx + 8} ${ry + rh / 2}M${W - 22} ${py + ph - 8}C${W - 6} ${by} ${W - 6} ${ry + rh / 2} ${rx + rw - 8} ${ry + rh / 2}`, 'none', '#7a5bd6', 6, 'stroke-dasharray="2 11"');
        o += plate(8, py, pw, ph) + plate(W / 2 + 4, py, pw, ph) + (cut ? T(la, py + 27, `5 + ${x}`, 21, INK) + T(lb, py + 27, `5 + ${y}`, 21, INK) : '') + G(30, 19, .95, head('bear', cut)) + G(W - 30, 19, .95, head('rabbit', cut)) + badge(8 + pw - 20, 20, q.a) + badge(W / 2 + 24, 20, q.b);
        o += R(bx, by + 5, bw, s + 16, 12, '#8a5a2c', 'opacity=".25"') + R(bx, by, bw, s + 16, 12, '#ffb84d') + [0, 1].map(k => R(bx + 5 + k * (s * 5 + 9), by + 5, s * 5 + 7, s + 6, 9, cut ? '#fff3bf' : '#fff')).join('');
        ['FA', 'FB'].forEach((z, k) => {
          const l = S.it.filter(i => i.z === z), x0 = bx + 8.5 + k * (s * 5 + 9);
          for (let i = 0; i < 5; i++) {
            o += C(x0 + s * (i + .5), by + 8 + s / 2, s * .4, 'none', `stroke="${i === l.length && live ? '#e0862f' : '#e3cfae'}" stroke-width="2.4" stroke-dasharray="5 4"`);
            if (l[i]) tk += token(l[i].id, x0 + s * (i + .5), by + 8 + s / 2, G(0, 0, (s - 3) / 28, k ? DONUT : COOKIE), live);
          }
          S.z[z] = [k * W / 2, by - 14, W / 2, s + 50];
        });
        o += plate(rx, ry, rw, rh) + (cut ? '' : T(W / 2, ry + rh / 2 + 6, 'จานเศษ', 16, '#b08a58'));
        if (cut) { // เศษไหลลงจาน อยู่ข้างละฝั่ง
          const z = Math.min(s, (rw - 40) / (x + y)), x0 = W / 2 - (z * (x + y) + 14) / 2;
          let n = 0; ['A', 'B'].forEach((o2, k) => S.it.filter(i => i.z === o2).forEach(it => { tk += token(it.id, x0 + z * (n + .5) + k * 14, ry + rh / 2, G(0, 0, (z - 3) / 28, k ? DONUT : COOKIE)); n++; }));
          o += badge(bx + bw - 4, by, 10, '#1e7b45') + badge(rx + rw - 4, ry, S.ti || S.ph === 'done' ? x + y : '?', '#7a5bd6');
        } else { lay('A', 8, py, pw, 5, sp, COOKIE, ph); lay('B', W / 2 + 4, py, pw, 5, sp, DONUT, ph); S.z.A = [0, 0, W / 2, ph + py]; S.z.B = [W / 2, 0, W / 2, ph + py]; }
        return o + tk;
      }
    }
  };

  (window.Games = window.Games || {}).numbond = window.NumGame({
    id: 'numbond', name: 'Number bond', sub: 'แบ่งขนมให้หมีกับกระต่าย แล้วพิมพ์คำตอบ', b: '#a9703f', scenes: scenes,
    ex: ['8 = 5 + ?', '6 = ? + ?', '8 + 7 = ?'],
    make(L, lv) {
      if (L.each) return { a: rnd(L.each[0], L.each[1]), b: rnd(L.each[0], L.each[1]) };
      const n = rnd(L.n[0], L.n[1]); return lv ? { n: n } : { n: n, a: rnd(1, n - 1) };
    },
    key: q => [q.n, q.a, q.b].join(),
    wrong: q => q.b ? (Math.min(q.a, q.b) < 6 || Math.max(q.a, q.b) > 9 ? 'ต้องเป็น 6 ถึง 9 จึงแยก 5 แล้วเหลือเศษ' : '') : q.n < 2 || q.n > 10 || q.a && q.a >= q.n ? 'โจทย์ผิด ' + q.n : '',
    full: q => q.b ? `${q.a} + ${q.b} = ${q.a + q.b}` : q.a ? `${q.n} = ${q.a} + ${q.n - q.a}` : `${q.n} แยกได้ ${ways(q)} แบบ`,
    read: q => q.b ? `${q.a} + ${q.b} = ?` : q.a ? `${q.n} = ${q.a} + ?` : '',
    init(q) {
      const add = (n, z) => { for (let i = 0; i < n; i++) S.it.push({ id: z + i, z: z, own: z }); };
      S.it = []; S.ways = []; S.z = {};
      if (q.b) { add(q.a, 'A'); add(q.b, 'B'); } else add(q.n, 'T');
      S.msg = q.b ? say().five : q.a ? say().one(q) : say().all(q, ways(q));
    },
    eq(q) {
      const t = S.ph !== 'do', x = q.a - 5, y = q.b - 5;
      if (!q.b && q.a) return num(q.n) + sign('=') + num(q.a) + sign('+') + box(q.n - q.a);
      if (!q.b) return S.ph === 'done' ? `<span>${this.full(q)}</span>` : num(q.n) + sign('=') + (t ? num(cnt('A')) : blank) + sign('+') + (t ? box(cnt('B')) : blank);
      return !t ? num(q.a) + sign('+') + num(q.b) + sign('=') + blank : S.ti === 0 ? num(x) + sign('+') + num(y) + sign('=') + box(x + y) : num(10) + sign('+') + num(x + y) + sign('=') + box(q.a + q.b);
    },
    old: q => q.b && S.ph !== 'do' ? `${q.a} = 5 + ${q.a - 5} และ ${q.b} = 5 + ${q.b - 5}` : '',
    below: q => q.a ? '' : `<div class="nb-ways">${Array.from({ length: ways(q) }, (_, i) => S.ways[i] ? `<b class="nb-on">${S.ways[i][0]} + ${S.ways[i][1]}</b>` : '<b>?</b>').join('')}</div>`,
    go: () => S.q.b ? '' : say().go,
    zones: () => S.q.b ? ['FA', 'FB', 'A', 'B'] : ['A', 'B', 'T'],
    move(it, z) { // z ว่าง = แตะ ให้ไปที่ที่ควรไป
      const hard = !!S.q.b;
      if (hard) z = z ? (z.charAt(0) === 'F' ? 'F' + it.own : it.own) : it.z === it.own ? 'F' + it.own : it.own; // ของใครลงช่องคนนั้น
      else z = z || (it.z === 'T' ? 'A' : 'T');
      if (z === it.z) return;
      if (hard && z !== it.own && cnt(z) >= 5) { S.msg = say().full; return; }
      S.it.splice(S.it.indexOf(it), 1); it.z = z; S.it.push(it); S.mood = 'idle';
      if (hard && cnt('FA') === 5 && cnt('FB') === 5) N.ready();
    },
    check() {
      const q = S.q, t = say(), a = cnt('A');
      if (q.a && a !== q.a) return t.want(q.a, a);
      if (!q.a) { // แบ่งแบบไหนก็ได้ แต่ต้องไม่ซ้ำ
        S.free = true;
        if (a === 0 || a === q.n) return t.none;
        if (S.ways.some(w => w[0] === a || w[1] === a)) return t.same(a, q.n - a);
      }
      S.it.forEach(i => { if (i.z === 'T') i.z = 'B'; });
      return true;
    },
    asks(q) {
      const t = say(), r = q.a + q.b - 10, a = cnt('A'), b = cnt('B');
      if (q.b) return [{ ans: r, msg: t.ask1(q.a - 5, q.b - 5), hint: t.hint1, why: `${q.a - 5} + ${q.b - 5} = ${r}` }, { ans: 10 + r, msg: t.ask2(r), hint: `เริ่มที่ 10 แล้วนับต่ออีก ${r}`, why: `10 + ${r} = ${10 + r}` }];
      return [{ ans: b, msg: t.ask, hint: t.hint, why: `${a} กับ ${b} รวมเป็น ${q.n}` }];
    },
    after(q) { // ระดับกลาง: ยังไม่ครบทุกแบบ เก็บของกลับแล้วแบ่งใหม่
      if (q.a) return false;
      S.ways.push([cnt('A'), cnt('B')]);
      const left = ways(q) - S.ways.length; if (!left) return false;
      S.it.forEach(i => { i.z = 'T'; }); Object.assign(S, { ph: 'do', bad: 0, num: '', mood: 'yes', msg: `ถูกแล้ว เจอ ${S.ways.length} แบบ เหลืออีก ${left} แบบ ลองแบ่งใหม่` });
      return true;
    }
  });
})();
