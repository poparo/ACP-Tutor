/* Ten frame: เติมช่อง 10 ช่องเอง แล้วพิมพ์ตัวเลข · ฉากแรก รถบัส 10 ที่นั่ง
   แกนของเกมอยู่ใน assets/numgame.js (วิธีเพิ่มฉากอยู่หัวไฟล์นั้น) ค่าของเกมมาจาก data/games/tenframe.json
   ง่าย q = { n } นับ · กลาง q = { a } หาอีกกี่ตัวเต็ม 10 · ยาก q = { a, b } สองกรอบ ย้ายให้กรอบหนึ่งเต็ม 10
   S.it = ของแต่ละชิ้น { id, z: อยู่ที่ไหน (stop = รออยู่ b0 b1 = กรอบ), k: ชนิดสัตว์, own: ที่เริ่ม } · ฉากต้องตั้ง S.z = กรอบของแต่ละที่ [x, y, w, h] ให้การลากรู้ว่าวางตรงไหน */
(function () {
  'use strict';
  const N = window.NumGame, S = N.S, INK = N.INK, R = N.R, C = N.C, P = N.P, T = N.T, G = N.G, head = N.head, token = N.token, num = N.num, sign = N.sign, box = N.box, rnd = N.rnd;
  const say = () => N.scene().say, at = z => S.it.filter(i => i.z === z).length;

  const scenes = {
    bus: {
      name: 'รถบัส 10 ที่นั่ง', sky: '#c9ecfb', who: 'bear',
      say: {
        n: () => 'ลากสัตว์ขึ้นรถให้หมด แล้วนับว่ามีกี่ตัว',
        a: q => `บนรถมี ${q.a} ตัว ลากเพื่อนขึ้นมาให้เต็ม 10 ที่นั่ง`,
        b: () => 'ลากสัตว์จากคันหนึ่งไปอีกคัน ให้มีรถเต็ม 10 ที่นั่งหนึ่งคัน',
        line: ['บนรถมี', 'ตัว'],
        askN: 'ขึ้นรถครบแล้ว บนรถมีกี่ตัว', askA: who => `รถเต็ม 10 แล้ว ${who}ขึ้นมาเพิ่มกี่ตัว`, askB: r => `คันหนึ่งเต็ม 10 อีกคันมี ${r} รวมเป็นเท่าไร`
      },
      paint(W, H) {
        const two = !!S.q.b, gap = two ? 10 : 0, road = 14;
        const n = two ? 2 : 1, stopH = two ? 0 : Math.max(92, H * .36), avail = (H - road - stopH - gap - 6) / n;
        const c = Math.max(26, Math.min((W - 74) / 5, (avail - 42) / 2, 74)), bw = c * 5 + 58, bh = c * 2 + 42, bx = (W - bw) / 2;
        const full = S.ph !== 'do';
        let o = '', tk = '';
        // เมฆ เนิน ถนน
        const hz = two ? H * .5 : avail * .72;
        o += G(W * .16, 24, 1, C(0, 6, 12, '#fff') + C(16, 0, 16, '#fff') + C(34, 7, 11, '#fff')) + G(W * .78, 40, .8, C(0, 6, 12, '#fff') + C(16, 0, 16, '#fff') + C(34, 7, 11, '#fff'));
        o += P(`M0 ${hz}Q${W * .25} ${hz - 46} ${W * .5} ${hz}T${W} ${hz - 12}V${H}H0z`, '#a6dc8a');
        S.z = {};
        for (let b = 0; b < n; b++) {
          const by = 4 + b * (avail + gap) + (avail - bh) / 2, gy = by + bh - 10, on = S.it.filter(i => i.z === 'b' + b), tenned = on.length === 10;
          o += R(0, gy + 2, W, 18, 0, '#7d8499') + P(`M6 ${gy + 11}H${W}`, 'none', '#fff', 2, 'stroke-dasharray="14 14"');
          o += R(bx, by, bw, bh - 14, 16, b ? '#2f9e8f' : '#ff6a3d') + R(bx, by, bw, 12, 8, b ? '#63c7b9' : '#ff9a73') + R(bx, by + bh - 28, bw, 14, 5, b ? '#1f7d71' : '#d9451c');
          for (let i = 0; i < 10; i++) {
            const x = bx + 8 + (i % 5) * c, y = by + 8 + (i > 4 ? c + 3 : 0), nx = i === on.length && !full;
            o += R(x + 2, y + 2, c - 4, c - 4, 8, tenned ? '#fff3bf' : '#e4f6ff') + (i >= on.length ? R(x + c * .28, y + c * .4, c * .44, c * .5, 6, '#a5d3ee') + R(x + c * .22, y + c * .68, c * .56, c * .2, 5, '#7db9dc') : '') + (nx ? R(x + 3, y + 3, c - 6, c - 6, 7, 'none', 'stroke="#ffb800" stroke-width="3" stroke-dasharray="7 5" class="nb-next"') : '');
            if (on[i]) tk += token(on[i].id, x + c / 2, y + c / 2 + 1, G(0, 0, (c - 8) / 40, head(on[i].k, full)), !full && !(!S.q.n && !two && on[i].own === 'b0'));
          }
          const fx = bx + 12 + c * 5;
          o += R(fx, by + 14, 40, c * .9, 8, '#e4f6ff') + G(fx + 19, by + 14 + c * .5, Math.min(.85, c / 50), head('bear')) + (two || full && !S.q.n ? R(fx + 2, by + 18 + c * .94, 36, Math.max(24, c * .72), 7, '#fff') + T(fx + 20, by + 18 + c * .94 + Math.max(24, c * .72) / 2 + 7, on.length, 20, tenned ? '#1e7b45' : INK) : R(fx + 4, by + 20 + c, 32, c * .72, 5, '#fff', 'opacity=".28"')) + C(bx + bw - 7, by + bh - 34, 5, '#fff3a8');
          o += [bx + bw * .22, bx + bw * .76].map(x => C(x, gy, 13, '#3b3f55') + C(x, gy, 6, '#dfe4f0')).join('');
          S.z['b' + b] = [0, by - 10, W, bh + 16];
        }
        if (!two) { // ป้ายรถเมล์กับสัตว์ที่รออยู่
          const sy = H - stopH, wait = S.it.filter(i => i.z === 'stop'), per = 5, cw = (W - 70) / per, rh = (stopH - 14) / 2, k = Math.min(cw, rh) / 44;
          o += R(0, sy + 2, W, stopH, 0, '#f3dcb5') + R(0, sy + 2, W, 5, 0, '#d9b98a');
          o += R(W - 34, sy - 14, 5, stopH, 2, '#6b7390') + R(W - 54, sy - 24, 45, 32, 8, '#2f6fd0') + R(W - 47, sy - 18, 31, 16, 4, '#fff') + R(W - 47, sy - 9, 31, 4, 0, '#2f6fd0') + C(W - 40, sy + 1, 3, '#fff') + C(W - 23, sy + 1, 3, '#fff');
          wait.forEach((it, i) => { tk += token(it.id, 10 + cw * (i % per + .5) + (i > 4 ? 8 : 0), sy + 11 + rh * ((i / per | 0) + .5), G(0, 0, k, head(it.k, false)), !full); });
          if (!wait.length) o += T((W - 40) / 2, sy + stopH / 2 + 8, 'ขึ้นรถครบแล้ว', 17, '#8a6a3c');
          S.z.stop = [0, sy, W, stopH];
        }
        return o + tk;
      }
    }
  };

  (window.Games = window.Games || {}).tenframe = window.NumGame({
    id: 'tenframe', name: 'Ten frame', sub: 'พาสัตว์ขึ้นรถบัส 10 ที่นั่ง แล้วพิมพ์คำตอบ', b: '#e8512f', scenes: scenes,
    ex: ['มีกี่ตัว', '7 + ? = 10', '8 + 5 = ?'],
    make(L) {
      const kinds = N.mix(Object.keys(N.ZOO).filter(k => k !== 'bear')).slice(0, 2); // หมีเป็นคนขับ
      if (L.n) return { n: rnd(L.n[0], L.n[1]), kinds: kinds };
      if (L.a) return { a: rnd(L.a[0], L.a[1]), kinds: kinds };
      let a, b; do { a = rnd(L.each[0], L.each[1]); b = rnd(L.each[0], L.each[1]); } while (a + b < 11 || Math.max(a, b) < L.big);
      return { a: a, b: b, kinds: kinds };
    },
    key: q => [q.n, q.a, q.b].join(),
    wrong: q => q.n ? (q.n > 10 ? 'เกิน 10 ช่อง' : '') : !(q.a >= 1 && q.a <= 9) || q.b && (q.b > 9 || q.a + q.b < 11) ? 'โจทย์ผิด ' + q.a + ' + ' + q.b : '',
    full: q => q.b ? `${q.a} + ${q.b} = ${q.a + q.b}` : q.n ? `มี ${q.n} ตัว` : `${q.a} + ${10 - q.a} = 10`,
    read: q => q.b ? `${q.a} + ${q.b} = ?` : q.n ? '' : `${q.a} + ? = 10`,
    init(q) {
      const add = (n, z, k) => { for (let i = 0; i < n; i++) S.it.push({ id: 'p' + S.it.length, z: z, k: q.kinds[k], own: z }); };
      S.it = []; S.z = {};
      if (q.n) add(q.n, 'stop', 0); else { add(q.a, 'b0', 0); if (q.b) add(q.b, 'b1', 1); else add(Math.min(10, 12 - q.a), 'stop', 1); }
      S.msg = say()[q.b ? 'b' : q.n ? 'n' : 'a'](q);
    },
    eq(q) {
      if (q.n) return `<span>${say().line[0]}</span>${box(q.n)}<span>${say().line[1]}</span>`;
      if (!q.b) return num(q.a) + sign('+') + box(10 - q.a) + sign('=') + num(10);
      return (S.ph !== 'do' ? num(10) + sign('+') + num(q.a + q.b - 10) : num(q.a) + sign('+') + num(q.b)) + sign('=') + box(q.a + q.b);
    },
    old: q => q.b && S.ph !== 'do' ? `${q.a} + ${q.b} คือ` : '',
    go: () => '',
    zones: () => S.q.b ? ['b0', 'b1'] : ['b0', 'stop'],
    move(it, z) { // z ว่าง = แตะ ให้ไปที่ที่ควรไป
      const q = S.q; z = z || (q.b ? (it.z === 'b0' ? 'b1' : 'b0') : it.z === 'stop' ? 'b0' : 'stop');
      if (z === it.z || !q.n && !q.b && it.own === 'b0' || z !== 'stop' && at(z) >= 10) return;
      S.it.splice(S.it.indexOf(it), 1); it.z = z; S.it.push(it); S.mood = 'idle';
      if (q.n ? at('b0') === q.n : at('b0') === 10 || at('b1') === 10) N.ready();
    },
    asks(q) {
      const t = say(), who = N.ZOO[q.kinds[1]].th, r = q.a + q.b - 10;
      if (q.n) return [{ ans: q.n, msg: t.askN, hint: q.n >= 5 ? 'แถวบนเต็มมี 5 ตัว นับแถวล่างต่อจาก 5' : 'แตะนิ้วนับทีละตัว', why: `มี ${q.n} ตัว` }];
      if (!q.b) return [{ ans: 10 - q.a, msg: t.askA(who), hint: `นับเฉพาะ${who}`, why: `${q.a} กับ ${10 - q.a} รวมเป็น 10` }];
      return [{ ans: 10 + r, msg: t.askB(r), hint: `เริ่มที่ 10 แล้วนับต่ออีก ${r}`, why: `10 + ${r} = ${10 + r}` }];
    }
  });
})();
