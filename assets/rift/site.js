// ตัวต่อระหว่างเว็บกับเกม Rift Monster Shooter โหลดก่อนไฟล์ของเกมทุกไฟล์ (ไฟล์อื่นในโฟลเดอร์นี้มาจาก _tools/rift/import.py)
{
  const host = parent.RiftHost;
  window.HUNT_KEY = 'rift:' + host.who + ':'; // เหรียญ อาวุธ และชั้นที่ไปถึง จำตามเครื่อง แยกตามคน ไม่ปนกับข้อมูลของเว็บ ห้ามเปลี่ยน ของที่เด็กสะสมไว้จะหาย
  document.getElementById('exit').onclick = () => host.exit();
  window.RiftReady = () => { try { return !!G.Sim && !!G.Draw && typeof boot === 'function'; } catch { return false; } }; // ไฟล์มาครบทุกไฟล์
  window.RiftStop = () => { try { G.mute(true); G.test.hold = true; G.test.D.renderer.forceContextLoss(); } catch {} }; // หยุดเสียงและคืนหน่วยความจำของภาพ 3 มิติ
  addEventListener('pagehide', window.RiftStop);

  // ปุ่ม Back ของ Android (คู่กับ assets/back.js ดูความหมายของค่าที่คืนที่นั่น)
  for (const t of ['pointerup', 'click', 'keydown']) addEventListener(t, e => { if (e.isTrusted) host.tap(); }, true); // ไม่นับ .click() จากโค้ด
  const el = id => document.getElementById(id), view = () => document.body.dataset.v, paused = () => document.body.classList.contains('paused');
  const CLOSE = { opts: 'oBack', zoo: 'zBack', room: 'rBack', end: 'eHome', shop: 'leave' }; // หน้าที่ซ้อนอยู่ กับปุ่มปิดของหน้านั้น
  // หน้าหยุดใช้ของเกมเอง (#rest) เติมปุ่มออกเกมกับหน้ายืนยันจากตรงนี้ เพราะ index.html และ style.css ถูก import.py เขียนทับ
  document.head.insertAdjacentHTML('beforeend', '<style>#rest.ask{display:flex}#rest [hidden]{display:none!important}#rest .two #pGo{grid-column:1/3;order:-1}#rest .two .mid{padding-left:6px;padding-right:6px;font-size:17px}#rest .hsure{grid-template-columns:1fr}#rest .hsure>*{grid-column:auto}@media(max-height:680px) and (min-aspect-ratio:1/1){#rest .card:not(.hsure) .two{grid-template-columns:1fr 1.3fr 1fr}#rest .two #pGo{grid-column:auto;order:0}#rest .hsure{width:min(100%,460px)}}</style>');
  const rest = el('rest'); rest.querySelector('.card').dataset.pane = 'pause'; el('pGo').dataset.first = '';
  el('pHome').insertAdjacentHTML('beforebegin', '<button type="button" class="mid" data-h="quit">ออกเกม</button>');
  rest.insertAdjacentHTML('beforeend', '<div class="card hsure" data-pane="sure" hidden><h2>ออกจากเกมไหม</h2><p>ออกแล้วจะกลับไปหน้ารวมเกม</p><button type="button" class="big" data-h="stay" data-first>เล่นต่อ</button><button type="button" class="mid" data-h="out">ยืนยัน</button></div>');
  const halt = host.halt(rest, { go: () => el('pGo').click(), stay: () => rest.classList.remove('ask') });
  // เกมเปิดและปิดหน้าหยุดได้หลายทาง (ปุ่มหยุดเกม สลับแอป เครื่องที่สร้างห้องพาลงลิฟต์) จึงดูจากคลาส paused
  new MutationObserver(() => {
    if (halt.asking || paused() === halt.on) return;
    if (!paused()) return halt.close();
    halt.open(); if (!G.test.room) el('pHome').textContent = 'กลับสู่เมนูหลัก'; // ในห้องหลายคน เกมเขียนว่า "ออกจากห้อง"
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.GameSite = {
    back() {
      const v = view();
      if (el('load')) return 'out';
      if (halt.asking) { halt.back(); return 'step'; }
      if (v === 'title') { rest.classList.add('ask'); halt.ask(); return 'step'; }
      if (paused()) { if (halt.on) halt.back(); else el('pGo').click(); return 'step'; }
      const pick = el('pick'); if (pick && !pick.hidden) { pick.click(); return 'step'; } // แผ่นเลือกอาวุธ แตะที่ว่าง = ปิด
      if (v === 'end' && el('eHome').hidden) el('eMore').click(); // ชนะในห้องหลายคน: ปุ่มที่มีคือ "กลับห้อง"
      else if (CLOSE[v]) el(CLOSE[v]).click();
      else if (v === 'story') G.test.go('title'); // หน้าเล่าเรื่องไม่มีปุ่มกลับ
      else if (v === 'play') G.test.pause(true);
      else { G.test.go('play'); G.test.pause(true); G.test.go(v); } // ลิฟต์และฉากเปิดตัว: เกมหยุดได้เฉพาะหน้า play จึงสลับไปหยุดแล้วกลับมาในจังหวะเดียว
      return 'step';
    },
  };
  // หยุดระหว่างฉากเปิดตัวจอมปีศาจแล้วไปที่อื่น: ข้ามฉากก่อน ไม่งั้นตัวละครในฉากค้างอยู่ (ห้องหลายคน เกมเก็บฉากเองอยู่แล้ว)
  addEventListener('click', e => { if (view() === 'scene' && !G.test.room && e.target.closest('#pHome, #cheat .lifts button')) el('cSkip').click(); }, true);
}
