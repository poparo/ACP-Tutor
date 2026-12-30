/* เส้นจำนวน: ขยับเองทีละชั้น แล้วพิมพ์ตัวเลข · ฉากแรก ลิฟต์ส่งของ
   แกนของเกมอยู่ใน assets/numgame.js (วิธีเพิ่มฉากอยู่หัวไฟล์นั้น) ค่าของเกมมาจาก data/games/numline.json
   โจทย์ q = { a, b, r, op, miss } โดย a op b = r และ miss = ช่องที่หายไป (a, b หรือ r)
   ถ้าไม่รู้ตัวตั้ง (? + 5 = 8) เริ่มที่ปลายทาง แล้วเด็กถอยกลับไปหาจุดเริ่ม */
(function () {
  'use strict';
  const N = window.NumGame, S = N.S, INK = N.INK, R = N.R, C = N.C, P = N.P, T = N.T, G = N.G, head = N.head, token = N.token, num = N.num, sign = N.sign, box = N.box, rnd = N.rnd;
  const say = () => N.scene().say, up = d => say().dir[d > 0 ? 0 : 1];
  const PARCEL = R(-11, -8, 22, 17, 3, '#e2a45f') + R(-3, -8, 6, 17, 0, '#ff6b6b') + R(-11, -8, 22, 4, 2, '#c98743') + P('M0 -8q-6 -7 -7 -1q0 2 7 1q6 -7 7 -1q0 2 -7 1', '#ff6b6b');
  function cam() { // ช่องล่างสุดที่เห็น: กลางเห็น 11 ชั้น ยากเห็น 21 ชั้น เลื่อนตามลิฟต์ แต่ให้เห็นชั้นที่เริ่มด้วยถ้าอยู่ใกล้พอ
    const v = S.L.tens ? 20 : 10, top = S.L.max - v; let o = S.pos - v / 2;
    if (Math.abs(S.pos - S.from) <= v) o = Math.max(S.from - v, Math.min(S.from, o));
    if (v === 20) o = Math.max(S.pos - 17, Math.min(S.pos - 3, o)); // ลิฟต์ไม่ชิดขอบจอ
    return Math.max(0, Math.min(top, o));
  }

  const scenes = {
    lift: {
      name: 'ลิฟต์ส่งของ', sky: '#25346b', who: 'cat',
      say: {
        dir: ['ขึ้น', 'ลง'], go: 'ถึงแล้ว',
        r: (q, w) => `ลิฟต์อยู่ชั้น ${q.a} กด${w} ${q.b} ชั้น เพื่อไปส่งของ`,
        b: (q, w) => `ลิฟต์อยู่ชั้น ${q.a} กดไปหากระต่ายที่ชั้น ${q.r} แล้วดูว่า${w}กี่ชั้น`,
        a: (q, w) => `ลิฟต์${w}มา ${q.b} ชั้น ตอนนี้อยู่ชั้น ${q.r} ลองกดย้อนกลับไปชั้นที่เริ่ม`,
        ask: { r: 'ส่งของแล้ว ลิฟต์อยู่ชั้นไหน', b: 'ถึงแล้ว ลิฟต์ขยับไปกี่ชั้น', a: 'ใช่เลย ตอนแรกลิฟต์อยู่ชั้นไหน' },
        read: 'ดูเลขสีเหลืองที่ตรงกับลิฟต์',
        wait: (to, at) => `กระต่ายรออยู่ชั้น ${to} ตอนนี้ลิฟต์อยู่ชั้น ${at}`,
        try: (w, n, from) => `ลองกด${w} ${n} ชั้น เริ่มจากชั้น ${from}`,
        more: (w, n) => `กด${w}อีก ${n} ชั้นก็ถึงแล้ว`,
        did: (w, n, all) => `${w}มา ${n} ชั้นแล้ว โจทย์บอก ${all} ชั้น`
      },
      paint(W, H) {
        const q = S.q, hard = !!S.L.tens, M = S.L.max, u = (H - 16) / (hard ? 21.4 : 10.9), half = u / 2, fin = S.ph === 'done';
        const y = f => H - 14 - half - f * u, off = cam();
        const X = hard ? 70 : 74, sx = 126, sw = Math.min(92, W * .24), rx = sx + sw, rw = W - rx - (hard ? 48 : 10);
        let sky = '';
        for (let i = 0; i < 16; i++) sky += C((i * 67 + 13) % W, (i * 41 + 9) % (H - 20), i % 3 ? 1.2 : 2, '#fff', 'opacity=".55"');
        // ตึก: ช่องลิฟต์กับห้องแต่ละชั้น
        const top = y(M) - half, base = y(0) + half, far = rx + rw;
        let b = R(sx - 6, top - 9, sw + rw + 12, base - top + 9, 7, '#ff8a5c');
        for (let i = 0; i <= M; i++) {
          const y0 = y(i) - half, my = y(i), k = Math.min(1, u / 34);
          b += R(rx, y0, rw, u, 0, i % 2 ? '#ffe2ad' : '#fff0d2') + R(rx, y0 + u - (hard ? 1 : 2), rw, hard ? 1 : 2, 0, '#e9b978');
          if (hard) { for (let w = rx + 62; w < far - 10; w += 22) b += R(w, my - u * .28, 11, u * .5, 1.5, (i * 7 + w | 0) % 3 ? '#6fb7ec' : '#ffcf5a'); continue; }
          const wx = rx + rw * .62, ww = Math.min(40, rw * .24);
          b += i % 3 === 1 ? R(wx - ww / 2, my - u * .32, ww, u * .58, 3, '#6fb7ec') + R(wx - 1, my - u * .32, 2, u * .58, 0, '#fff')
            : i % 3 === 2 ? G(wx, y0 + u - 2, k, P('M0 -8C-14 -12 -12 -26 -3 -16C-4 -30 8 -30 4 -16C14 -26 14 -10 0 -8z', '#46b36b') + P('M-6 -9H6L4 0H-4z', '#e2764a')) : R(wx - ww / 2, my - u * .26, ww, u * .46, 3, '#ff9fb0') + C(wx, my - u * .03, u * .13, '#fff');
          if (rw > 110) b += R(far - 25, y0 + u * .16, 17, u * .84 - 2, 3, '#8a5a3a') + C(far - 12, my + 2, 1.7, '#ffd23f');
        }
        b += R(sx, top - 3, sw, base - top + 3, 4, '#33406f') + P(`M${sx + sw / 2} ${top}V${y(S.pos)}`, 'none', '#8b98cc', 2);
        for (let i = 1; i <= M; i++) b += P(`M${sx + 6} ${y(i) + half}H${sx + sw - 6}`, 'none', '#4a5a94', hard ? 1 : 2);
        // เส้นจำนวน ระดับยาก: ขีดทุกชั้น หลักสิบยาวและมีสี
        b += P(`M${X} ${y(M) - (hard ? 6 : 0)}V${y(0)}`, 'none', '#fff', 3);
        for (let i = 0; i <= M; i++) {
          const ten = hard && i % 10 === 0, five = hard && i % 5 === 0, l = !hard ? 6 : ten ? 13 : five ? 9 : 6;
          b += P(`M${X - l} ${y(i)}H${X + l}`, 'none', ten ? '#ffd23f' : '#fff', ten ? 4 : 2.6);
          if (!hard || five) b += T(X + (hard ? 17 : 12), y(i) + (ten ? 6.5 : 5.5), i, hard ? (ten ? 19 : 14) : Math.min(18, u * .72), ten ? '#ffd23f' : '#fff', 'start');
        }
        // รอยขยับ เส้นโค้งละหนึ่งครั้ง
        let nth = 0;
        S.path.slice(1).forEach((p, i) => {
          const f = S.path[i], d = Math.abs(p - f), w = d === 10 ? 58 : hard ? 26 : 34, c = p > f ? '#5df0b8' : '#ffb199', m = (y(p) + y(f)) / 2; nth++;
          b += P(`M${X - 7} ${y(f)}C${X - w - 7} ${y(f)} ${X - w - 7} ${y(p)} ${X - 7} ${y(p)}`, 'none', c, 3.2);
          if (d === 10) b += T(X - 31, m + 6, 10, 17, c); else if (!hard && (S.count || S.ph !== 'do' && S.bad || S.ph === 'show' || fin)) b += T(X - 38, m + 5, nth, 14, c, 'end');
        });
        // ลูกค้า โผล่เมื่อรู้ปลายทางหรือส่งถึงแล้ว
        const show = q.miss !== 'a' && (q.miss === 'b' || S.ph !== 'do'), ck = hard ? .8 : Math.min(1, u / 38);
        if (show) b += G(rx + 22, y(S.goal) + (hard ? 0 : 1), ck, head('rabbit', S.ph !== 'do')) + (S.ph !== 'do' ? G(rx + 22 + 32 * ck, y(S.goal) + 8 * ck, ck * .9, PARCEL) : '');
        // ตัวลิฟต์ เลื่อนนุ่มๆ ไปตำแหน่งใหม่
        const ch = hard ? 38 : u - 3, k = ch / 40, open = S.ph !== 'do' && q.miss !== 'a', cx = sx + sw / 2;
        const car = R(3 - sw / 2, -ch / 2, sw - 6, ch, 6, '#ffd23f') + R(7 - sw / 2, -ch / 2 + 3, sw - 14, ch - 6, 4, '#fff6d6') + G(-sw * .2, 1, k * .92, head('cat', S.ph !== 'do')) + (open ? '' : G(sw * .22, ch * .16, k * .85, PARCEL)) +
          R(X + (hard ? 15 : 10) - cx, -13, hard ? 36 : 30, 26, 7, '#ffd23f') + T(X + (hard ? 33 : 25) - cx, 6.5, S.pos, hard ? 19 : 17, INK) + P(`M${X + (hard ? 16 : 11) - cx} -6l-${hard ? 12 : 7} 6l${hard ? 12 : 7} 6z`, '#ffd23f');
        const tower = R(-20, H - 14, W + 40, 200, 0, '#4c9a63') + b + token('car', cx, y(S.pos), car);
        let over = '';
        if (hard) {
          // ตึกย่อทั้งหลัง 0 ถึง 100 ด้านขวา บอกว่าตอนนี้อยู่แถวไหน
          const mx = W - 20, mt = 24, mh = H - 48, my = f => mt + mh * (1 - f / 100);
          over += R(W - 42, 0, 42, H, 0, '#1b2752') + R(mx - 7, mt, 14, mh, 4, '#ff8a5c') + T(mx, 17, 100, 14, '#fff') + T(mx, H - 8, 0, 14, '#fff');
          for (let i = 10; i < 100; i += 10) over += P(`M${mx - 7} ${my(i)}H${mx + 7}`, 'none', '#fff', 1.4);
          over += R(mx - 12, my(off + 20), 24, mh * .2, 5, '#ffffff22', 'stroke="#fff" stroke-width="2"') + (show ? G(mx, my(S.goal), .5, head('rabbit')) : '') + C(mx, my(S.pos), 6, '#ffd23f', 'stroke="#3b2320" stroke-width="2"');
          // แถบรวมรอยขยับ เพราะเส้นโค้งเก่าอาจเลื่อนพ้นจอ
          const mv = S.path.slice(1).map((p, i) => p - S.path[i]);
          if (mv.length) {
            const t = [10, 1, -10, -1].map(d => [d, mv.filter(m => m === d).length]).filter(x => x[1]);
            const nm = d => (d > 0 ? '+' : '−') + Math.abs(d), sum = l => l.reduce((a, x) => a + wd(x) + 4, 8), wd = x => x.length > 4 ? 26 + x.length * 5.4 : x.length > 2 ? 34 : 26;
            let l = t.flatMap(([d, n]) => Array(n).fill(nm(d))); if (sum(l) > W - 48 - sx) l = t.map(([d, n]) => n > 1 ? `${nm(d)} × ${n}` : nm(d)); // ยาวไปก็ยุบเป็น −10 × 3
            const w = l.map(wd), all = sum(l), h = 28, x0 = Math.max(4, W - 48 - all), y0 = S.pos - off > 10 ? H - h - 6 : 6;
            let x = x0 + 6; over += R(x0, y0, all, h, 9, '#1b2752', 'stroke="#fff" stroke-width="2"');
            l.forEach((s, i) => { const up = s[0] === '+'; over += R(x, y0 + 4, w[i], h - 8, 6, up ? '#5df0b8' : '#ffb199') + T(x + w[i] / 2, y0 + 19, s, 14, INK); x += w[i] + 4; });
          }
        }
        return sky + token('cam', 0, off * u, tower) + over;
      }
    }
  };

  (window.Games = window.Games || {}).numline = window.NumGame({
    id: 'numline', name: 'เส้นจำนวน', sub: 'ขยับลิฟต์ทีละชั้น แล้วพิมพ์คำตอบ', b: '#3c4f9e', arrow: true, scenes: scenes,
    ex: ['3 + 5 = ?', '3 + ? = 8', '? + 5 = 8'],
    make(L) {
      const op = Math.random() < .5 ? '+' : '−', miss = N.pick(L.ask);
      let a, b, r;
      do {
        b = L.tens ? rnd(L.tens[0], L.tens[1]) * 10 + rnd(L.ones[0], L.ones[1]) : rnd(L.step[0], L.step[1]);
        a = rnd(L.tens ? 5 : 1, L.max); r = op === '+' ? a + b : a - b;
      } while (r < 0 || r > L.max || Math.max(a, r) <= (L.over || 0));
      return { a: a, b: b, r: r, op: op, miss: miss };
    },
    key: q => q.a + q.op + q.b + q.miss,
    wrong: (q, L) => (q.op === '+' ? q.a + q.b : q.a - q.b) !== q.r || q.b < 1 || Math.min(q.a, q.r) < 0 || Math.max(q.a, q.r) > L.max || L.ask.indexOf(q.miss) < 0 ? 'โจทย์ผิด ' + [q.a, q.op, q.b, '=', q.r].join(' ') : '',
    full: q => `${q.a} ${q.op} ${q.b} = ${q.r}`,
    read: q => ['a', 'b', 'r'].map((k, i) => (i ? [q.op, '='][i - 1] + ' ' : '') + (k === q.miss ? '?' : q[k])).join(' '),
    init(q) {
      const back = q.miss === 'a', from = back ? q.r : q.a;
      Object.assign(S, { pos: from, from: from, goal: back ? q.a : q.r, dir: (q.op === '+') !== back ? 1 : -1, path: [from], count: q.miss !== 'b' });
      S.msg = say()[q.miss](q, up(q.op === '+' ? 1 : -1));
    },
    eq: q => [[q.a, 'a'], q.op, [q.b, 'b'], '=', [q.r, 'r']].map(x => Array.isArray(x) ? (x[1] === q.miss ? box(q[q.miss]) : num(x[0])) : sign(x)).join(''),
    ctrl() {
      const bt = (d, big) => `<button type="button" data-nb="mv${d}"${big ? ' class="nb-big"' : ''}${S.pos + d < 0 || S.pos + d > S.L.max ? ' disabled' : ''}>${N.icon(d > 0 ? 'M5 15l7-7 7 7' : 'M5 9l7 7 7-7')}${up(d)} ${Math.abs(d)}</button>`;
      return `<div class="nb-mv">${S.L.tens ? bt(10, 1) + bt(-10, 1) + bt(1) + bt(-1) : bt(1, 1) + bt(-1, 1)}</div>`;
    },
    go: () => say().go,
    act(a) {
      const n = S.pos + Number(a.slice(2)); if (a.slice(0, 2) !== 'mv' || !(n >= 0 && n <= S.L.max)) return;
      if (S.path.length > 1 && S.path[S.path.length - 2] === n) S.path.pop(); else S.path.push(n); // ย้อนก้าวเดิม = ลบรอยเดิม
      S.pos = n; if (S.mood === 'hint') S.mood = 'idle';
    },
    check() {
      const q = S.q, t = say(), far = Math.abs(S.goal - S.pos), did = (S.pos - S.from) * S.dir;
      if (!far) return true;
      if (q.miss === 'b') return t.wait(q.r, S.pos);
      if (did <= 0) return t.try(up(S.dir), q.b, S.from);
      return S.bad ? t.more(up(did < q.b ? S.dir : -S.dir), far) : t.did(up(S.dir), did, q.b);
    },
    asks(q) {
      const m = q.miss, t = say();
      return [{ ans: q[m], msg: t.ask[m], hint: m === 'b' ? (S.L.tens ? 'รวมป้าย 10 กับ 1 ที่กดไปทั้งหมด' : 'นับเส้นโค้งข้างเลขทีละอัน') : t.read, why: this.full(q) }];
    }
  });
})();
