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
  let held = false; // กล่องถามเปิดอยู่
  window.GameSite = {
    back() {
      const v = view();
      if (el('load') || v === 'title') return 'home';
      if (paused()) { el('pGo').click(); return 'step'; } // หน้าหยุดของเกมเอง
      const pick = el('pick'); if (pick && !pick.hidden) { pick.click(); return 'step'; } // แผ่นเลือกอาวุธ แตะที่ว่าง = ปิด
      if (v === 'end' && el('eHome').hidden) { el('eMore').click(); return 'step'; } // ชนะในห้องหลายคน: ปุ่มที่มีคือ "กลับห้อง"
      if (CLOSE[v]) { el(CLOSE[v]).click(); return 'step'; }
      if (v === 'story') { G.test.go('title'); return 'step'; } // หน้าเล่าเรื่องไม่มีปุ่มกลับ
      if (v === 'play') G.test.pause(true); else { G.test.go('play'); G.test.pause(true); G.test.go(v); } // ลิฟต์และฉากเปิดตัว: เกมหยุดได้เฉพาะหน้า play จึงสลับไปหยุดแล้วกลับมาในจังหวะเดียว
      held = true;
      return G.test.room ? { play: 'เพื่อนในห้องยังเล่นอยู่ ระหว่างนี้ปีศาจทำอะไรเราไม่ได้' } : 'play';
    },
    resume() { held = false; if (paused()) el('pGo').click(); },
    home() { held = false; el('pHome').click(); },
  };
  // เล่นหลายคน: เครื่องที่สร้างห้องพาลงลิฟต์หรือปิดห้อง เกมเลิกหยุดเอง กล่องถามต้องปิดตาม
  new MutationObserver(() => { if (held && !paused()) { held = false; host.drop(); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  // หยุดระหว่างฉากเปิดตัวจอมปีศาจแล้วไปที่อื่น: ข้ามฉากก่อน ไม่งั้นตัวละครในฉากค้างอยู่ (ห้องหลายคน เกมเก็บฉากเองอยู่แล้ว)
  addEventListener('click', e => { if (view() === 'scene' && !G.test.room && e.target.closest('#pHome, #cheat .lifts button')) el('cSkip').click(); }, true);
}
