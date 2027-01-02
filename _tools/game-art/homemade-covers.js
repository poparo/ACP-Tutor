// ถ่ายภาพปกของเกมใหญ่ (หมวด Homemade Games) จากฉากจริงในเกม → assets/games/<id>.webp 640×400
// ใช้: เปิดเว็บด้วย python3 -m http.server 8123 ที่โฟลเดอร์หลัก แล้ว node _tools/game-art/homemade-covers.js [id ...]  (ต้องมี playwright)
// ภาพเป็นฉากของเกมล้วน ซ่อนปุ่มและตัวหนังสือ ไม่แต่งภาพ เลือกฉากที่ไม่น่ากลัวสำหรับเด็กเล็ก
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const URL = process.env.SITE || 'http://localhost:8123/', OUT = path.join(__dirname, '../../assets/games');
const BARE = 'body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}';
const SHOT = { // size = ขนาดจอ, set = จัดฉาก, mute = ฟังก์ชันของเกมที่วาดปุ่มและชื่อเกมลง canvas (ไม่ให้วาดตอนถ่าย), clip = [x, y, กว้าง] (สูง = กว้าง × 5/8)
  playground: { size: [1280, 800], wait: 9000, set: () => { // กลางรอบ: คนไล่ตัวแดง เพื่อนในน้ำแข็ง กับคนที่กำลังหนี
    Object.assign(G.test.me, { who: 2 }); Object.assign(G.test.set, { cpu: 4, chasers: 1, draw: false }); G.test.start(); const P = G.play; P.phase = P.sim.phase = 'go'; P.sim.step = () => {};
    [[2, 3.9, 5.2, .1, 'r'], [4, 2.5, 3.4, .4, 'c'], [3, 1.3, 5.3, .3, 'r', true], [1, 5.2, 3.6, .2, 'r'], [5, .2, 2.4, -.7, 'r']].forEach(([who, x, z, yaw, side, ice], i) => { const a = P.a[i]; P.bodies[i].root.removeFromParent(); Object.assign(a, { who, x, y: 0, z, yaw, side, frozen: !!ice, run: ice ? 0 : 1, ground: true, crouch: false, hid: false }); P.bodies[i] = new G.Body(who); P.g.add(P.bodies[i].root); });
    P.signs = () => { G.camera.position.set(2.7, 1.9, 9.4); G.camera.lookAt(2.7, 1.25, 3); };
  }, clip: [200, 130, 960] },
  rift: { size: [1280, 800], wait: 9000, clip: [95, 135, 920] }, // หน้าแรก: ตัวละคร 4 คนกับอาวุธ
  chase: { size: [1280, 800], wait: 9000, set: () => { G.test.pick(0, true); G.test.go('pick'); }, clip: [130, 60, 960] }, // หน้าเลือกตัวละคร: ทั้งครอบครัว
  build: { size: [1280, 800], wait: 9000, set: () => [...document.querySelectorAll('button')].find(b => /ปราสาท/.test(b.textContent)).click(), clip: [230, 120, 840] }, // ปราสาทกับรถก่อสร้าง
  sniper: { size: [1280, 800], wait: 4000, mute: ['title', 'disc', 'shield'], clip: [118, 170, 1000] }, // ตำรวจกับฝูงชนในเมือง
  lift: { size: [640, 1100], wait: 3000, clip: [45, 290, 550] }, // หน้าแรก: ผีเด็กแอบมองจากลิฟต์
};
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  for (const id of process.argv[2] ? process.argv.slice(2) : Object.keys(SHOT)) {
    const s = SHOT[id], p = await b.newPage({ viewport: { width: s.size[0], height: s.size[1] } });
    await p.addInitScript(() => localStorage.setItem('acp:guest', JSON.stringify({ nick: 'T', age: 8, school: 'x', grade: 'p2' })));
    await p.route(u => u.origin !== new (globalThis.URL)(URL).origin, r => r.abort()); // ไม่ส่งข้อมูลออกนอกเครื่อง
    if (s.mute) await p.route('**/' + id + '/*.js*', async r => { const q = await r.fetch(); r.fulfill({ response: q, body: s.mute.reduce((t, f) => t.replace(new RegExp('function ' + f + '\\(.*?\\) \\{'), '$& return;'), await q.text()) }); });
    await p.goto(URL + '#/game/' + id); await p.locator('#ov [data-disc]').click(); await p.waitForTimeout(s.wait);
    if (id === 'lift') await p.evaluate(() => { const r = document.querySelector('.u-lifth').shadowRoot, x = document.createElement('style'); x.textContent = 'canvas~*,.ui,.hud{visibility:hidden!important}'; r.appendChild(x); });
    else { const f = p.frames()[1]; if (s.set) await f.evaluate(s.set); await f.addStyleTag({ content: BARE }); await p.waitForTimeout(2500); }
    const [x, y, w] = s.clip, png = (await p.screenshot({ clip: { x, y, width: w, height: w * 5 / 8 } })).toString('base64');
    const webp = await p.evaluate(async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = 640; c.height = 400; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 640, 400); return c.toDataURL('image/webp', .8).split(',')[1]; }, png);
    fs.writeFileSync(path.join(OUT, id + '.webp'), Buffer.from(webp, 'base64')); console.log(id, Buffer.from(webp, 'base64').length); await p.close();
  }
  await b.close();
})();
