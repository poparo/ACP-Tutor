/* วาดภาพปกของเส้นจำนวน Ten frame และ Number bond จากชิ้นส่วนเดียวกับในเกม (assets/numgame.js) ภาพปกมินิเกม และ Little Builder
   ใช้: node _tools/game-art/number-covers.js  → เขียน assets/games/{numline,tenframe,numbond,mini,build}.svg */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '../..');
const box = { window: {}, document: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/numgame.js'), 'utf8'), box);
const { R, C, P, G, head } = box.window.NumGame;
// ตัวเลขเป็นเส้น ไม่ต้องใช้ฟอนต์
const NUM = ['M0-8C-7-8-7 8 0 8S7-8 0-8z', 'M-4-5L1-8V8', 'M-5-4C-5-10 6-10 5-3C4 1-3 4-5 8H6', 'M-5-7C2-10 7-3-1-1C8 0 5 10-5 7', 'M2 8V-8L-6 3H6', 'M5-8H-4L-5-1C2-4 7 0 5 4C3 9-3 9-6 6'];
const digit = (x, y, n, f) => G(x, y, .95, P(NUM[n], 'none', f, 4));
const cookie = C(0, 0, 13, '#d99a55') + C(0, 0, 13, 'none', 'stroke="#b97a38" stroke-width="2"') + [[-5, -2], [4, -5], [6, 3], [-1, 5], [-7, 5], [0, -1]].map(a => C(a[0], a[1], 1.9, '#5f3517')).join('');
const parcel = R(-11, -8, 22, 17, 3, '#e2a45f') + R(-3, -8, 6, 17, 0, '#ff6b6b') + R(-11, -8, 22, 4, 2, '#c98743') + P('M0 -8q-6 -7 -7 -1q0 2 7 1q6 -7 7 -1q0 2 -7 1', '#ff6b6b');
const ART = {
  numline: ['#1f2a63', '#1a2456', '#0a1030', (() => {
    const y = i => 170 - i * 27, hop = i => `M62 ${y(i)}C34 ${y(i)} 34 ${y(i + 1)} 58 ${y(i + 1)}`;
    return R(144, 26, 130, 160, 8, '#ff8a5c') + [0, 1, 2, 3, 4, 5].map(i => R(150, y(i) - 13, 118, 25, 0, i % 2 ? '#ffe3b0' : '#fff0d0')).join('') + R(150, 22, 46, 161, 4, '#33406f') + [0, 1, 4, 5].map(i => R(214, y(i) - 8, 16, 15, 3, '#7cc4f5') + R(240, y(i) - 8, 16, 15, 3, '#7cc4f5')).join('') +
      R(152, 73, 42, 44, 7, '#ffd23f') + G(173, 97, .95, head('cat')) + P('M173 24V73', 'none', '#fff', 3) + G(236, 90, .78, head('rabbit')) + G(236, 113, .8, parcel) +
      R(66, 20, 46, 166, 14, '#fff7e4') + P('M104 34V172', 'none', '#33406f', 4) + [0, 1, 2, 3, 4, 5].map(i => P(`M98 ${y(i)}H110`, 'none', '#33406f', 4) + digit(83, y(i), i, i === 3 ? '#e2531f' : '#33406f')).join('') + P(hop(0) + hop(1) + hop(2), 'none', '#3ddba4', 6);
  })()],
  tenframe: ['#e8512f', '#dc4524', '#5e1505', (() => {
    const k = ['bear', 'rabbit', 'cat', 'frog', 'chick'];
    let b = R(28, 30, 258, 128, 22, '#ffcf3f') + R(28, 30, 258, 18, 9, '#ffe07d') + R(28, 134, 258, 24, 8, '#f0a81c');
    for (let i = 0; i < 10; i++) { const x = 40 + (i % 5) * 41, y = 50 + (i > 4) * 42; b += R(x, y, 36, 37, 7, '#d8f1ff') + (i < 7 ? G(x + 18, y + 20, .82, head(k[i % 5])) : R(x + 9, y + 15, 18, 19, 5, '#8fc7e8')); }
    return b + R(248, 56, 34, 40, 8, '#d8f1ff') + C(279, 142, 6, '#fff6c9') + [84, 226].map(x => C(x, 160, 18, '#3b3f55') + C(x, 160, 8, '#dfe4f0')).join('');
  })()],
  numbond: ['#a9703f', '#9d6534', '#3d1f08', P('M160 72L88 132M160 72L232 132', 'none', '#7a4a21', 8) + C(160, 58, 40, '#fff3da') + [[-14, -14], [14, -14], [-14, 14], [14, 14], [0, 0]].map(a => G(160 + a[0] * 1.2, 58 + a[1] * 1.2, .86, cookie)).join('') +
    C(80, 142, 36, '#ffd9a0') + C(240, 142, 36, '#ffd9a0') + [[66, 128], [96, 128], [80, 156], [226, 142], [256, 142]].map(a => G(a[0], a[1], 1.15, cookie)).join('') + G(34, 104, 1.35, head('bear')) + G(286, 104, 1.35, head('rabbit'))],
  mini: ['#8a35e8', '#7d28db', '#2f0a5c', (() => { // ถุงเท้า ปุ่มไฟ เฟือง: 3 การ์ดจากเมนูของเกม
    const card = (x, y, a, b) => `<g transform="translate(${x} ${y}) rotate(${a})">${R(-46, -58, 92, 116, 16, '#fff') + R(-39, -51, 78, 102, 11, '#bfe6fb') + b}</g>`;
    const sock = f => P('M-11-34H11V4C11 9 14 11 20 14C30 19 27 34 14 34H2C-7 34-11 28-11 20z', f) + R(-13, -38, 26, 11, 4, '#fff6dc') + P('M-11-16H11M-11-4H11', 'none', '#ffd23f', 6);
    const cog = [0, 45, 90, 135].map(d => `<rect x="-6" y="-33" width="12" height="66" rx="3" fill="#ff9f43" transform="rotate(${d})"/>`).join('') + C(0, 0, 25, '#ff9f43') + C(0, 0, 17, '#ffc93c') + C(0, 0, 7, '#2b2d42');
    const lamp = (x, y, f) => C(x, y, 14.5, '#2b2d42') + C(x, y, 11.5, f);
    return card(68, 106, -10, sock('#ff5a4a')) + card(252, 106, 10, cog) + card(160, 94, 0, lamp(-17, -30, '#ff5a4a') + lamp(17, -30, '#ffc93c') + lamp(-17, 2, '#3fa7f0') + lamp(17, 2, '#45bf63') + P('M0 22l4.500 9.500 10.300 1.300-7.600 7.200 2 10.200L0 45.300l-9.200 4.900 2-10.200-7.600-7.200 10.300-1.300z', '#ffd23f', '#fff', 2));
  })()],
  build: ['#2a50d8', '#2346c6', '#0a1a5c', (() => { // รถเครนกำลังวางหลังคาบ้าน ช่างน้อยยืนรอ
    const wheel = (x, r) => C(x, 172, r, '#33363d') + C(x, 172, r * .42, '#ffd23f');
    const house = R(78, 104, 118, 74, 4, '#ffd54d') + P('M80 122H194M80 140H194M80 158H194', 'none', '#eebb2c', 3) + R(94, 122, 32, 56, 4, '#2f80ed') + C(119, 152, 3, '#ffd23f') + R(142, 120, 40, 32, 3, '#fff') + R(146, 124, 32, 24, 2, '#a9e4ff') + P('M162 124V148M146 136H178', 'none', '#fff', 3);
    const roof = G(137, 62, 1, `<g transform="rotate(-6)">${P('M0-28L78 22H-78z', '#ff6b52') + P('M0-28L78 22H62L0-16L-62 22H-78z', '#d9402a') + C(0, 6, 8, '#fff') + C(0, 6, 5, '#a9e4ff')}</g>`);
    const crane = P('M262 140L128 10l9-9L278 128z', '#ff9f1c') + P('M242 121l9-9M218 98l9-9M194 74l9-9M170 51l9-9', 'none', '#d97a00', 4) + R(212, 136, 96, 30, 7, '#ff9f1c') + P('M262 138V112q0-7 7-7h17q5 0 8 5l14 28z', '#ff9f1c') + P('M271 132V115h14l9 17z', '#a9e4ff') + wheel(232, 15) + wheel(286, 15);
    const kid = P('M20 178V150q0-15 21-15t21 15V178z', '#ff7a1a') + R(36, 136, 10, 42, 0, '#38b6ff') + R(22, 98, 38, 38, 13, '#ffc89a') + P('M20 108Q20 82 41 82T62 108z', '#ffe14a') + R(14, 104, 54, 8, 4, '#ffe14a') + C(33, 121, 3, '#3b2320') + C(49, 121, 3, '#3b2320') + P('M36 128q5 4 10 0', 'none', '#3b2320', 3);
    return G(12, 13, .925, house + crane + P('M134 10V36', 'none', '#33363d', 4) + roof + kid);
  })()]
};
Object.keys(ART).forEach(id => {
  const [bg, dot, shade, art] = ART[id]; let dots = '';
  for (let x = 0; x < 9; x++) for (let y = 0; y < 6; y++) dots += `<circle cx="${18 + x * 36 + (y % 2) * 18}" cy="${16 + y * 34}" r="5"/>`;
  const css = `.o *{fill:#fff;stroke:#fff;stroke-width:15px;stroke-linejoin:round;stroke-linecap:round;opacity:1}.h{opacity:.24}.h *{fill:${shade};stroke:${shade};stroke-width:15px;stroke-linejoin:round;stroke-linecap:round;opacity:1}.o path[fill=none],.h path[fill=none]{fill:none}`;
  const body = art.replace(/ +\/>/g, '/>').replace(/ >/g, '>').replace(/-?\d+\.\d{3,}/g, m => String(Math.round(m * 100) / 100));
  fs.writeFileSync(path.join(root, 'assets/games', id + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 320 200"><!-- วาดจาก _tools/game-art/number-covers.js --><style>${css}</style><rect width="320" height="200" fill="${bg}"/><g fill="${dot}">${dots}</g><g class="h" transform="translate(4 7)">${body}</g><g class="o">${body}</g><g>${body}</g></svg>`);
  console.log(id, fs.statSync(path.join(root, 'assets/games', id + '.svg')).size);
});
