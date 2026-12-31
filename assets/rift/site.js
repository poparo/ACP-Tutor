// ตัวต่อระหว่างเว็บกับเกม Rift Monster Shooter โหลดก่อนไฟล์ของเกมทุกไฟล์ (ไฟล์อื่นในโฟลเดอร์นี้มาจาก _tools/rift/import.py)
{
  const host = parent.RiftHost;
  window.HUNT_KEY = 'rift:' + host.who + ':'; // เหรียญ อาวุธ และชั้นที่ไปถึง จำตามเครื่อง แยกตามคน ไม่ปนกับข้อมูลของเว็บ ห้ามเปลี่ยน ของที่เด็กสะสมไว้จะหาย
  document.getElementById('exit').onclick = () => host.exit();
  window.RiftReady = () => { try { return !!G.Sim && !!G.Draw && typeof boot === 'function'; } catch { return false; } }; // ไฟล์มาครบทุกไฟล์
  window.RiftStop = () => { try { G.mute(true); G.test.hold = true; G.test.D.renderer.forceContextLoss(); } catch {} }; // หยุดเสียงและคืนหน่วยความจำของภาพ 3 มิติ
  addEventListener('pagehide', window.RiftStop);

  // ปุ่ม Back ของ Android (คู่กับ rift.js) คืนค่า true = เกมรับไว้แล้ว ยังอยู่ในเกม, false = ออกไปหน้ารวมเกม
  for (const t of ['pointerup', 'click', 'keydown']) addEventListener(t, e => { if (e.isTrusted) host.tap(); }, true); // ไม่นับ .click() จากโค้ด
  const el = id => document.getElementById(id), view = () => document.body.dataset.v;
  const CLOSE = { opts: 'oBack', zoo: 'zBack', room: 'rBack', end: 'eHome', shop: 'leave' }; // หน้าที่ซ้อนอยู่ กับปุ่มปิดของหน้านั้น
  window.RiftBack = () => {
    if (el('load') || document.body.classList.contains('paused') || view() === 'title') return false;
    const v = view();
    if (v === 'end' && el('eHome').hidden) el('eMore').click(); // ชนะในห้องหลายคน: ปุ่มที่มีคือ "กลับห้อง"
    else if (CLOSE[v]) el(CLOSE[v]).click();
    if (v === 'story') G.test.go('title'); // หน้าเล่าเรื่องไม่มีปุ่มกลับ
    if (v === 'ride' || v === 'scene') { G.test.go('play'); G.test.pause(true); G.test.go(v); } // เกมหยุดได้เฉพาะหน้า play จึงสลับไปหยุดแล้วกลับมาในจังหวะเดียว
    else if (view() === 'play') el('pause').click(); // รวมร้านที่เปิดระหว่างเล่น: ออกจากร้านแล้วหยุด
    return true;
  };
  // หยุดระหว่างฉากเปิดตัวจอมปีศาจแล้วไปที่อื่น: ข้ามฉากก่อน ไม่งั้นตัวละครในฉากค้างอยู่ (ห้องหลายคน เกมเก็บฉากเองอยู่แล้ว)
  addEventListener('click', e => { if (view() === 'scene' && !G.test.room && e.target.closest('#pHome, #cheat .lifts button')) el('cSkip').click(); }, true);
}
